import express, { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { streamReply } from '../controllers/streamReply.ts';
import { compatibleTriage, reply, replyWithTools, triage } from '../controllers/supportController.ts';

export const aiRoutes = Router();

aiRoutes.use(rateLimit({
    windowMs: 60_000,
    limit: 10,
    standardHeaders: 'draft-8', // (IETF (Internet Engineering Task Force) technische Standards für Internetprotokolle)
    legacyHeaders: false,
    message: { message: 'Zu viele Anfragen. Versuche es später erneut.' },
}));

aiRoutes.use(express.json({ limit: '16kb' }));
aiRoutes.post('/triage', triage);
aiRoutes.post('/triage-compatible', compatibleTriage);
aiRoutes.post('/reply', reply);
aiRoutes.post('/reply/stream', streamReply);
aiRoutes.post('/reply/tools', replyWithTools);
