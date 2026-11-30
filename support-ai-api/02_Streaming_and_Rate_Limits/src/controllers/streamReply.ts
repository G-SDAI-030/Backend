import type { RequestHandler, Response } from 'express';
import { aiClient, model } from '../ai/clients.ts';
import { logUsage } from '../ai/logUsage.ts';
import { prepareReply, REPLY_MAX_TOKENS, REPLY_SYSTEM } from '../ai/reply.ts';
import { triageAnthropic } from '../ai/triageAnthropic.ts';
import { AiResponseError } from '../errors/AiResponseError.ts';
import { supportInput } from '../schemas/triageSchemas.ts';

function writeEvent(res: Response, event: 'delta' | 'done' | 'error', data: object): void {
    if (!res.headersSent) {
        res.set({
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache',
        });
    }

    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export const streamReply: RequestHandler = async (req, res, next) => {
    const abort = new AbortController();

    function onClose() {
        if (!res.writableFinished) abort.abort();
    }

    res.once('close', onClose);

    try {
        const { text } = supportInput.parse(req.body);
        const { category } = await triageAnthropic(text, abort.signal);
        if (abort.signal.aborted || res.destroyed) return;

        const reply = prepareReply(text, category);

        if (reply.source === null) {
            writeEvent(res, 'delta', { text: reply.answer });
        } else {
            const stream = aiClient.messages.stream(
                {
                    model,
                    max_tokens: REPLY_MAX_TOKENS,
                    system: REPLY_SYSTEM,
                    messages: [{ role: 'user', content: reply.prompt }],
                },
                { signal: abort.signal },
            );

            stream.on('text', (delta) => {
                if (!abort.signal.aborted && !res.destroyed) {
                    writeEvent(res, 'delta', { text: delta });
                }
            });

            const modelResponse = await stream.finalMessage();
            logUsage('reply.stream', modelResponse.usage.input_tokens, modelResponse.usage.output_tokens);

            if (abort.signal.aborted || res.destroyed) return;

            if (modelResponse.stop_reason === 'max_tokens') {
                writeEvent(res, 'error', { message: 'Die Antwort wurde am Token-Limit abgeschnitten.' });
                res.end();
                return;
            }

            if (modelResponse.stop_reason !== 'end_turn') {
                throw new AiResponseError('Die Supportantwort wurde nicht vollständig erstellt.');
            }

            const answer = modelResponse.content
                .filter(block => block.type === 'text')
                .map(block => block.text)
                .join('')
                .trim();

            if (!answer) {
                throw new AiResponseError('Das Modell hat keine Supportantwort geliefert.');
            }
            if (!res.headersSent) writeEvent(res, 'delta', { text: answer });
        }

        writeEvent(res, 'done', { category, source: reply.source });
        res.end();
    } catch (error) {
        if (abort.signal.aborted) {
            console.info('Der Client hat den Request abgebrochen.');
            return;
        }

        if (res.destroyed) return;

        if (!res.headersSent) {
            next(error);
            return;
        }

        console.error('Die Modellantwort im Stream ist fehlgeschlagen.');
        writeEvent(res, 'error', { message: 'Die Antwort konnte nicht abgeschlossen werden.' });
        res.end();
    } finally {
        res.off('close', onClose);
    }
};
