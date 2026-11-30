import { createMcpExpressApp } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './server.ts';

const port = Number(process.env.MCP_PORT ?? 3002);
const app = createMcpExpressApp();
const handleMcp = toNodeHandler(createMcpHandler(createServer));

app.all('/mcp', (req, res) => {
    console.log('MCP', req.body?.method ?? req.method);
    return handleMcp(req, res, req.body);
});

app.listen(port, '127.0.0.1', () => {
    console.log(`http://127.0.0.1:${port}/mcp`);
});
