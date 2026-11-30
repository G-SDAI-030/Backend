import express from 'express';
import { config } from './config.ts';
import { connectMcp, mcpClient } from './mcp/client.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { assistantRoutes } from './routes/assistantRoutes.ts';

const app = express();
app.use(express.json({ limit: '16kb' }));
app.use('/assistant', assistantRoutes);
app.use((_req, res) => res.status(404).json({ message: 'Route nicht gefunden.' }));
app.use(errorHandler);

await connectMcp();
const server = app.listen(config.PORT, '127.0.0.1', () => {
    console.log(`http://127.0.0.1:${config.PORT}`);
});

function shutdown() {
    server.close();
    void mcpClient.close().catch(() => console.error('MCP Verbindung konnte nicht geschlossen werden.'));
}

server.on('error', error => {
    console.error('Die API konnte nicht gestartet werden:', error.message);
    process.exitCode = 1;
    shutdown();
});
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
