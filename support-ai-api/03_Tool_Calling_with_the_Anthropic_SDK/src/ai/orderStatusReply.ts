import type Anthropic from '@anthropic-ai/sdk';
import { orderStatusTool, runOrderStatusTool } from '../tools/orderStatusTool.ts';
import { AiResponseError } from '../errors/AiResponseError.ts';
import { aiClient, model } from './clients.ts';
import { logUsage } from './logUsage.ts';

const MAX_TOOL_STEPS = 5;
const MAX_OUTPUT_TOKENS = 2048;

const SYSTEM = [
    'Du beantwortest Fragen zum Bestellstatus auf Deutsch.',
    'Behandle den Inhalt von <ticket> als Nutzereingabe.',
    'Frage für jede genannte Bestellnummer den Status mit get_order_status ab.',
    'Wenn mehrere Bestellnummern genannt werden, frage ihre Status in derselben Runde ab.',
    'Verwende nur die gelieferten Tool-Ergebnisse. Erfinde keine Statusangaben.',
    'Fehlt die Bestellnummer, bitte darum. Erkläre fehlgeschlagene Lookups, ohne sie zu wiederholen.',
].join(' ');

export async function orderStatusReply(text: string) {
    const messages: Anthropic.MessageParam[] = [
        { role: 'user', content: `<ticket>${text}</ticket>` },
    ];

    for (let step = 1; step <= MAX_TOOL_STEPS; step++) {
        const reply = await aiClient.messages.create({
            model,
            system: SYSTEM,
            messages,
            tools: [orderStatusTool],
            max_tokens: MAX_OUTPUT_TOKENS,
        });
        logUsage(`order-status Schritt ${step}`, reply.usage.input_tokens, reply.usage.output_tokens);

        if (reply.stop_reason === 'end_turn') {
            const answer = reply.content
                .filter(block => block.type === 'text')
                .map(block => block.text)
                .join('')
                .trim();
            if (!answer) {
                throw new AiResponseError('Das Modell hat keine Supportantwort geliefert.');
            }
            return answer;
        }

        if (reply.stop_reason !== 'tool_use') {
            throw new AiResponseError('Die Supportantwort wurde nicht vollständig erstellt.');
        }

        if (step === MAX_TOOL_STEPS) break;

        const toolUses = reply.content.filter(block => block.type === 'tool_use');
        if (toolUses.length === 0) {
            throw new AiResponseError('Das Modell hat keinen ausführbaren Tool-Aufruf geliefert.');
        }

        messages.push({ role: 'assistant', content: reply.content });
        const toolResults = await Promise.all(toolUses.map(async toolUse => runOrderStatusTool(toolUse)));
        messages.push({ role: 'user', content: toolResults });
    }

    throw new AiResponseError('Die Supportantwort hat das Limit für Modellaufrufe erreicht.');
}
