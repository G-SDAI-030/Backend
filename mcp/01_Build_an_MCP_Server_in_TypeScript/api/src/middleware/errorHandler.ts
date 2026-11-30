import Anthropic from '@anthropic-ai/sdk';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AgentError } from '../errors/AgentError.ts';

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) return next(error);

    if (error instanceof ZodError) {
        res.status(400).json({ message: 'Erlaubt sind text mit 1 bis 1000 Zeichen und mode: order, return oder both.' });
        return;
    }
    if (error instanceof Error && 'type' in error) {
        if (error.type === 'entity.parse.failed') {
            res.status(400).json({ message: 'Der Body enthält ungültiges JSON.' });
            return;
        }
        if (error.type === 'entity.too.large') {
            res.status(413).json({ message: 'Der Body ist zu groß.' });
            return;
        }
    }
    if (error instanceof AgentError) {
        res.status(502).json({ message: error.message });
        return;
    }
    if (error instanceof Anthropic.AnthropicError) {
        console.error('Modellaufruf fehlgeschlagen', { name: error.name });
        res.status(502).json({ message: 'Der Modelldienst konnte die Anfrage nicht beantworten.' });
        return;
    }
    console.error('Interner Serverfehler');
    res.status(500).json({ message: 'Interner Serverfehler.' });
};
