# Agents und MCP

Zwei eigenständige Dienste in einem Projekt:

| Ordner | Aufgabe | Adresse |
| --- | --- | --- |
| `mcp` | Stellt die Shop Tools über Streamable HTTP bereit | `http://127.0.0.1:3002/mcp` |
| `api` | Koordiniert zwei Agents und verbindet sie mit dem MCP Server | `http://127.0.0.1:3000/assistant` |

Eine Datenbank wird nicht benötigt. Die Daten sind fiktiv.

## Starten

Verwende Node.js 26 und installiere die Abhängigkeiten in beiden Ordnern mit `npm ci`. Lege in beiden Ordnern eine `.env` anhand der jeweiligen Vorlage an. Trage den Anthropic API Key und den Namen deines Claude Modells in `api/.env` ein. Für den MCP Server ist `MCP_PORT` die einzige Einstellung.

Terminal 1:

```bash
cd mcp
npm run dev
```

Terminal 2:

```bash
cd api
npm run dev
```

Starte den MCP Server zuerst. Die Agent API verbindet sich beim Start mit seinem MCP Endpunkt.

MCP ohne Modell ausprobieren, während der MCP Server läuft:

```bash
cd api
npm run tools
```

Details und Postman Collections stehen in [api/README.md](api/README.md) und [mcp/README.md](mcp/README.md).
