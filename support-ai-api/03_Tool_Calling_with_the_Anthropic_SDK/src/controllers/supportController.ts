import type { RequestHandler } from 'express';
import { orderStatusReply } from '../ai/orderStatusReply.ts';
import { prepareReply, writeReply } from '../ai/reply.ts';
import { triageAnthropic } from '../ai/triageAnthropic.ts';
import { triageCompatible } from '../ai/triageCompatible.ts';
import { supportInput } from '../schemas/triageSchemas.ts';

export const triage: RequestHandler = async (req, res) => {
    const { text } = supportInput.parse(req.body);
    res.json(await triageAnthropic(text));
};

export const compatibleTriage: RequestHandler = async (req, res) => {
    const { text } = supportInput.parse(req.body);
    res.json(await triageCompatible(text));
};

export const reply: RequestHandler = async (req, res) => {
    const { text } = supportInput.parse(req.body);
    const { category } = await triageAnthropic(text);
    const context = prepareReply(text, category);
    const answer = context.source === null ? context.answer : await writeReply(context.prompt);

    res.json({ answer, category, source: context.source });
};

export const replyWithTools: RequestHandler = async (req, res) => {
    const { text } = supportInput.parse(req.body);
    const answer = await orderStatusReply(text);
    res.json({ answer });
};
