import { connectMcp, mcpClient } from './client.ts';

try {
    await connectMcp();
    const { tools } = await mcpClient.listTools();
    console.log('Verfügbare Tools:', tools.map(tool => tool.name));

    const result = await mcpClient.callTool({
        name: 'get_order_status',
        arguments: { orderId: 'ORD-1001' },
    });
    console.log('Tool Ergebnis:', result);

    const resource = await mcpClient.readResource({ uri: 'shop://return-policy' });
    console.log('Resource:', resource.contents);

    const prompt = await mcpClient.getPrompt({
        name: 'order-status-reply',
        arguments: { orderId: 'ORD-1001' },
    });
    console.log('Prompt:', prompt.messages);
} finally {
    await mcpClient.close();
}
