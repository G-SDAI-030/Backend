import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

export const mcpClient = new Client(
    { name: 'shop-assistant', version: '1.0.0' },
    { versionNegotiation: { mode: 'auto' } },
);

export async function connectMcp() {
    const url = new URL(process.env.MCP_SERVER_URL ?? 'http://127.0.0.1:3002/mcp');
    await mcpClient.connect(new StreamableHTTPClientTransport(url));
}
