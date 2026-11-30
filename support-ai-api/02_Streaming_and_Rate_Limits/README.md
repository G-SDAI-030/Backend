# Support-API mit Anthropic und Streaming

Die API kategorisiert Supporttickets und beantwortet Fragen anhand hinterlegter Shopregeln. Alle Modellaufrufe verwenden dasselbe Claude Modell und denselben Anthropic API Key.

## Setup

1. Verwende Node.js 26 und installiere die Abhängigkeiten mit `npm ci`.
2. Kopiere `.env.example` nach `.env`.
3. Trage deinen Key bei `ANTHROPIC_API_KEY` ein. `LLM_MODEL` legt das Claude Modell fest.
4. Starte den Server mit `npm run dev`. Mit der Standardkonfiguration läuft er auf `http://127.0.0.1:3000`.

## Endpunkte

- `POST /ai/triage` kategorisiert das Ticket mit Structured Output über das Anthropic SDK.
- `POST /ai/triage-compatible` kategorisiert das Ticket über das OpenAI SDK. Die Anfrage geht an Anthropic, die Antwort wird mit Zod geprüft.
- `POST /ai/reply` kategorisiert das Ticket zuerst und erstellt danach eine Antwort anhand der passenden Shopregeln.
- `POST /ai/reply/stream` sendet die Antwort als Server Sent Events. Bei Erfolg folgt auf die `delta`-Events ein `done`-Event.

Sende an jeden Endpunkt einen JSON Body mit dem Feld `text`.

```json
{
  "text": "Wie lange dauert der Versand innerhalb Deutschlands?"
}
```

Unter `/ai` sind pro Client IP bis zu zehn Requests pro Minute möglich. Danach antwortet die API mit HTTP 429.
