import type Anthropic from '@anthropic-ai/sdk';
import { aiClient, model } from '../ai/client.ts';
import { mcpClient } from '../mcp/client.ts';
import type { AgentDefinition } from './agents.ts';

export async function runAgent(text: string, agent: AgentDefinition) {
    const { tools } = await mcpClient.listTools();
    const agentTools: Anthropic.Tool[] = tools
        .filter(tool => tool.name === agent.tool)
        .map(tool => ({
            name: tool.name,
            description: tool.description ?? '',
            input_schema: { ...tool.inputSchema, type: 'object', required: tool.inputSchema.required ?? [] },
        }));

    const messages: Anthropic.MessageParam[] = [{ role: 'user', content: `<frage>${text}</frage>` }];
    console.info(agent.name + ' gestartet');

    while (true) {
        const response = await aiClient.messages.create({
            model,
            max_tokens: 1024,
            system: agent.system + ' Antworte kurz auf Deutsch und nutze nur die Tool Ergebnisse.',
            tools: agentTools,
            messages,
        });
        const toolCalls = response.content.filter(block => block.type === 'tool_use');

        if (toolCalls.length === 0) {
            console.info(agent.name + ' fertig');
            return response.content.filter(block => block.type === 'text').map(block => block.text).join('');
        }

        messages.push({ role: 'assistant', content: response.content });
        const results: Anthropic.ToolResultBlockParam[] = [];

        for (const call of toolCalls) {
            console.info('MCP Tool', { agent: agent.name, tool: call.name });
            const result = await mcpClient.callTool({
                name: call.name,
                arguments: call.input as Record<string, unknown>,
            });
            const content = result.content.filter(block => block.type === 'text').map(block => block.text).join('\n');
            results.push({ type: 'tool_result', tool_use_id: call.id, content, is_error: result.isError ?? false });
        }
        messages.push({ role: 'user', content: results });
    }
}

/*

[
    {
        type: 'tool_use',
        id: 'toolu_123',
        name: 'get_order_status',
        input: { orderId: 'ORD-1001' }
    },
    {
        type: 'tool_use',
        id: 'toolu_456',
        name: 'get_order_status',
        input: { orderId: 'ORD-1002' }
    }
]

*/