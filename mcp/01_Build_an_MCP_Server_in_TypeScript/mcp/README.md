# Shop MCP Server

Ein eigenständiger MCP Server über Streamable HTTP. Er stellt zwei Tools, eine Resource und eine Prompt Vorlage mit fiktiven Shopdaten bereit.

## Setup und Start

Verwende Node.js 26 und installiere die Abhängigkeiten mit `npm ci`. Kopiere `.env.example` nach `.env`.

```dotenv
MCP_PORT=3002
```

```bash
npm run dev
```

Der MCP Endpunkt ist `http://127.0.0.1:3002/mcp`. `MCP_PORT` bestimmt den Port; ein eventuell kopierter Eintrag `PORT=3000` wird hier nicht verwendet. Der Server läuft unabhängig von der Agent API und kann mehrere MCP Clients bedienen.

## Tools

| Tool | Argumente | Ergebnis |
| --- | --- | --- |
| `get_order_status` | `orderId`, zum Beispiel `ORD-1001` | Bestellung mit Produkt und Status |
| `get_return_policy` | Keine | Allgemeine Rückgaberegeln |

`ORD-1001` ist versendet, `ORD-1002` ist zugestellt. Eine unbekannte Nummer liefert ein MCP Ergebnis mit `isError: true`. Die SDKs prüfen Tool Argumente anhand der Zod Schemas.

## Resource und Prompt

| Baustein | Abruf | Ergebnis |
| --- | --- | --- |
| Resource | `shop://return-policy` | Die Rückgaberegeln als JSON. Sie stammen aus denselben Daten wie `get_return_policy`. |
| Prompt | `order-status-reply` mit `orderId` | Eine vorbereitete Nachricht für eine kurze Kundenantwort zum Bestellstatus. |

Der Host liest die Resource, wenn er die Daten braucht. Beim Abruf des Prompts setzt der Server die Bestellnummer ein und liefert die fertige Nachricht zurück. Der Host kann sie anschließend an sein Modell schicken.

## Ausprobieren

Importiere [shop-mcp.postman_collection.json](postman/shop-mcp.postman_collection.json). Die vier Requests fragen die Toolliste, einen Bestellstatus, die Rückgaberegeln und eine unbekannte Bestellung ab. Sie gehen direkt an den MCP Server. Es wird kein Modell aufgerufen.

Alle Methoden laufen als JSON RPC über denselben Pfad `/mcp`. Welche Aktion gemeint ist, steht im Body als `tools/list` oder `tools/call`. Die zusätzlichen Header und `_meta` Felder in der Collection sind bereits vorbereitet.

Im Ordner `api` zeigt `npm run tools` einen Tool Aufruf, den Inhalt der Resource und die ausgefüllte Prompt Vorlage. Dafür reicht der MCP Server.

Optional mit MCP Inspector:

```bash
npx @modelcontextprotocol/inspector --transport http --server-url http://127.0.0.1:3002/mcp
```

## Dateien

| Datei | Aufgabe |
| --- | --- |
| `src/App.ts` | HTTP Endpunkt mit den MCP Adaptern bereitstellen |
| `src/server.ts` | MCP Server erzeugen und Tools, Resource und Prompt registrieren |
| `src/shopData.ts` | Fiktive Bestellungen und Rückgaberegeln |

`createMcpHandler(createServer)` verwaltet die MCP Requests. Der MCP Client liefert die Toolbeschreibungen an das Modell und führt dessen Toolanforderungen über diesen Server aus.

## Weitere Befehle

| Befehl | Funktion |
| --- | --- |
| `npm run typecheck` | TypeScript Typen prüfen |
| `npm run build` | JavaScript Dateien in `dist/` erzeugen |
| `npm start` | Den zuvor gebauten Code starten |
