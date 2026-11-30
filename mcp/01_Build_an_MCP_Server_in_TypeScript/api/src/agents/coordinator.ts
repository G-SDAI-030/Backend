import { agents } from './agents.ts';
import { runAgent } from './runAgent.ts';
import type { AssistantMode } from '../schemas/assistantSchemas.ts';

export async function coordinate(text: string, mode: AssistantMode) {
    if (mode === 'both') {
        const [order, returns] = await Promise.all([
            runAgent(text, agents.order),
            runAgent(text, agents.return),
        ]);

        return [
            { agent: 'order', answer: order },
            { agent: 'return', answer: returns },
        ];
    }

    return [{ agent: mode, answer: await runAgent(text, agents[mode]) }];
}
