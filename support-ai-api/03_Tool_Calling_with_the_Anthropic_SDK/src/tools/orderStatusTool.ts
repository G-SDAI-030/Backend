import type Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { orderStatusInput } from '../schemas/orderStatusSchemas.ts';

const orders = [
    { orderId: 'ORD-1042', status: 'versendet' },
    { orderId: 'ORD-1043', status: 'zugestellt' },
];

export const orderStatusTool: Anthropic.Tool = {
    name: 'get_order_status',
    description: 'Liefert den aktuellen Status einer Bestellung anhand ihrer Bestellnummer.',
    input_schema: { ...z.toJSONSchema(orderStatusInput), type: 'object' },
};

export function runOrderStatusTool(toolUse: Anthropic.ToolUseBlock): Anthropic.ToolResultBlockParam {
    const result = { type: 'tool_result' as const, tool_use_id: toolUse.id };
    const input = orderStatusInput.safeParse(toolUse.input);
    console.info('Tool-Aufruf', {
        name: toolUse.name,
        input: input.success ? input.data : '[ungültig]',
    });

    if (toolUse.name !== orderStatusTool.name || !input.success) {
        const content = 'Unbekanntes Tool oder ungültige Bestellnummer.';
        console.warn(content);
        return { ...result, content, is_error: true };
    }

    const order = orders.find(order => order.orderId === input.data.orderId);
    if (!order) {
        const content = `Bestellung ${input.data.orderId} wurde nicht gefunden.`;
        console.warn(content);
        return { ...result, content, is_error: true };
    }

    return { ...result, content: JSON.stringify(order) };
}
