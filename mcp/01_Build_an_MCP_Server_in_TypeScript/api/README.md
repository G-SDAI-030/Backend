# Agent API

Ein kleiner Shop Assistent mit zwei spezialisierten Agents. Seine Tools bezieht er vom separaten MCP Server im Nachbarordner `mcp`.

## Setup

Voraussetzung ist Node.js 26. Installiere die Abhängigkeiten mit `npm ci` und kopiere `.env.example` nach `.env`.

Trage deinen Anthropic API Key ein und setze `LLM_MODEL` auf ein Claude Modell, das mit deinem Key verfügbar ist.

```dotenv
ANTHROPIC_API_KEY=
LLM_MODEL=claude-haiku-5-5
PORT=3000
MCP_SERVER_URL=http://127.0.0.1:3002/mcp
```

```bash
npm run dev
```

Starte zuerst den MCP Server im Ordner `mcp` und danach diese API. Die API läuft unter `http://127.0.0.1:3000` und verbindet sich mit `MCP_SERVER_URL`. Mit `Ctrl+C` beendest du die API und ihre MCP Verbindung. Der separat gestartete MCP Server läuft weiter.

## MCP zuerst ohne Modell ausprobieren

```bash
npm run tools
```

Der MCP Server muss bereits laufen. Der Aufruf listet die Tools und fragt den Status von `ORD-1001` ab. Danach liest er die Rückgaberegeln als Resource und ruft die Prompt Vorlage mit der Bestellnummer ab. Im Terminal siehst du die Daten und die ausgefüllte Nachricht. Die Demo funktioniert ohne Modellaufruf.

Der MCP Client verwendet Streamable HTTP. Toolbeschreibungen und Toolaufrufe laufen über denselben MCP Endpunkt unter `http://127.0.0.1:3002/mcp`. Die SDKs übernehmen die JSON RPC Nachrichten und Protokolldetails.

## Mit Postman ausprobieren

Importiere [mcp-grundlagen.postman_collection.json](postman/mcp-grundlagen.postman_collection.json). Die Collection Variable `baseUrl` zeigt auf `http://127.0.0.1:3000`. URLs, Header und Bodies sind vorbereitet. Den Anthropic API Key lädt die API aus `.env`.

Die API bietet `POST /assistant`. Der JSON Body enthält `text` und optional `mode`:

```json
{
  "text": "Welchen Status hat ORD-1001?",
  "mode": "order"
}
```

| mode | Verhalten |
| --- | --- |
| `order` | Nur der Bestellagent arbeitet. Das ist auch der Standard, wenn mode fehlt. |
| `return` | Nur der Retourenagent erklärt die allgemeinen Rückgaberegeln. |
| `both` | Beide Agents arbeiten unabhängig voneinander parallel. |

Die Antwort kann zum Beispiel so aussehen. Die Formulierung des Modelltexts kann variieren.

```json
{
  "answers": [
    {
      "agent": "order",
      "answer": "Die Bestellung ORD-1001 mit der Tastatur wurde versendet."
    }
  ]
}
```

Jeder HTTP Request startet neue Gesprächsverläufe. Es wird kein Chatverlauf gespeichert. Wenn der Agent nach einer Bestellnummer fragt, sende beim nächsten Request die vollständige Frage samt Nummer.

Probiere die Requests einzeln in dieser Reihenfolge:

| Request | Erwartetes Ergebnis |
| --- | --- |
| 01 Bestellstatus | `200`, Bestellagent nennt den Status `versendet` für `ORD-1001`. |
| 02 Rückgaberegeln | `200`, Retourenagent erklärt die Regeln aus dem MCP Tool. |
| 03 Beide Agents | `200`, zwei getrennte Einträge in `answers` mit Bestellstatus und Rückgaberegeln. |
| 04 Unbekannte Bestellung | Das MCP Tool meldet einen Fehler. Der Agent soll erklären, dass die Bestellung nicht gefunden wurde. |
| 05 Bestellnummer fehlt | Der Bestellagent soll um die Nummer bitten und keine Nummer erfinden. |
| 06 bis 09 Eingabefehler | `400` bei leerem Text, unbekanntem mode, zusätzlichen Feldern oder ungültigem JSON. |

Erlaubt ist ein Text mit 1 bis 1000 Zeichen nach dem Entfernen äußerer Leerzeichen. Die API prüft diese Eingabe. Der MCP Server prüft die Tool Argumente mit Zod; Tool Fehler werden dem Modell als Fehlerergebnis zurückgegeben. `runAgent` zeigt den normalen Ablauf zwischen Modell und Tools. Sobald das Modell keine weiteren Tools anfordert, wird sein Antworttext zurückgegeben.

Im Terminal siehst du, welcher Agent startet, welches MCP Tool aufgerufen wird und wann der Agent fertig ist. Diese Requests lösen echte Modellaufrufe aus.

## Aufbau

```text
Postman → Express → Koordinator → ein oder zwei Agents
                                       ↓
                                   MCP Client
                                       ↓ HTTP
                                   MCP Server
                                       ↓
                               fiktive Shopdaten
```

Der Koordinator ist normaler TypeScript Code und wählt anhand von `mode`. Er ist kein dritter KI Agent. Bei `both` startet er mit `Promise.all` zwei unabhängige Durchläufe. Jeder Agent hat einen eigenen Gesprächsverlauf und eine eigene Aufgabe. Dem Modell wird jeweils nur das passende Tool angeboten. Beide können denselben API Client und dasselbe Modell verwenden.

| Datei | Aufgabe |
| --- | --- |
| `src/agents/agents.ts` | Aufgaben und erlaubte Tools der beiden Agents |
| `src/agents/coordinator.ts` | Auswahl und parallele Ausführung |
| `src/agents/runAgent.ts` | Modell und Tool Loop |
| `src/mcp/client.ts` | HTTP Verbindung zum separaten MCP Server herstellen |
| `src/mcp/inspect.ts` | Tool, Resource und Prompt direkt ausprobieren |
| `src/ai/client.ts` | Modellzugriff über das Anthropic SDK |
| `src/controllers/assistantController.ts` | Eingaben prüfen und Antworten senden |
| `src/routes/assistantRoutes.ts` | POST Route einbinden |
| `src/schemas/assistantSchemas.ts` | Eingaben und mode validieren |
| `src/middleware/errorHandler.ts` | Zentrale Fehlerantworten |
| `src/config.ts` | Umgebungsvariablen prüfen |
| `src/App.ts` | Express und MCP Verbindung starten |

## Weitere Befehle

| Befehl | Funktion |
| --- | --- |
| `npm run typecheck` | TypeScript Typen prüfen |
| `npm run build` | JavaScript Dateien in `dist/` erzeugen |
| `npm start` | Den zuvor gebauten Code starten |
