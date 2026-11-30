import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { orders, returnPolicy } from './shopData.ts';

const orderIdSchema = z.string().regex(/^ORD-\d{4}$/);

export function createServer() {
    const server = new McpServer({ name: 'shop-tools', version: '1.0.0' });

    server.registerTool('get_order_status', {
        description: 'Liefert den Status einer Bestellung. Die Bestellnummer muss wie ORD-1001 aussehen.',
        inputSchema: z.strictObject({ orderId: orderIdSchema }),
    }, ({ orderId }) => {
        console.log('get_order_status', orderId);
        const order = orders.find(entry => entry.orderId === orderId);
        if (!order) {
            return { isError: true, content: [{ type: 'text', text: 'Die Bestellung wurde nicht gefunden.' }] };
        }
        return { content: [{ type: 'text', text: JSON.stringify(order) }] };
    });

    server.registerTool('get_return_policy', {
        description: 'Liefert die allgemeinen Rückgaberegeln des Shops. Prüft keine konkrete Bestellung.',
        inputSchema: z.strictObject({}),
    }, () => {
        console.log('get_return_policy');
        return { content: [{ type: 'text', text: JSON.stringify(returnPolicy) }] };
    });

    server.registerResource('return-policy', 'shop://return-policy', {
        description: 'Die allgemeinen Rückgaberegeln des Shops.',
        mimeType: 'application/json',
    }, uri => ({
        contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(returnPolicy) }],
    }));

    server.registerPrompt('order-status-reply', {
        description: 'Bereitet eine Kundenfrage zum Status einer Bestellung vor.',
        argsSchema: z.object({ orderId: orderIdSchema }),
    }, ({ orderId }) => ({
        messages: [{
            role: 'user',
            content: {
                type: 'text',
                text: 'Prüfe den Status von ' + orderId + ' und formuliere eine kurze Kundenantwort.',
            },
        }],
    }));

    return server;
}
