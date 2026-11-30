import { Router } from 'express';
import { assistant } from '../controllers/assistantController.ts';

export const assistantRoutes = Router();
assistantRoutes.post('/', assistant);
