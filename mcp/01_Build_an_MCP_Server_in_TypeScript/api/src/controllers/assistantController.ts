import type { RequestHandler } from 'express';
import { coordinate } from '../agents/coordinator.ts';
import { assistantInput } from '../schemas/assistantSchemas.ts';

export const assistant: RequestHandler = async (req, res) => {
    const { text, mode } = assistantInput.parse(req.body);
    res.json({ answers: await coordinate(text, mode) });
};
