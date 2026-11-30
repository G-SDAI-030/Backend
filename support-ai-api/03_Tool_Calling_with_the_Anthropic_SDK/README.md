# Support-API mit Tool Calling

Die API beantwortet Supportanfragen. Beim Bestellstatus kann das Modell die Funktion `get_order_status` anfordern. Der Server prüft die Bestellnummer und sucht sie in einer kleinen Liste mit Beispielbestellungen.

## Setup

1. Verwende Node.js 26 und installiere die Abhängigkeiten mit `npm ci`.
2. Kopiere `.env.example` nach `.env`.
3. Trage deinen Key bei `ANTHROPIC_API_KEY` ein. `LLM_MODEL` legt das Claude-Modell fest.
4. Starte den Server mit `npm run dev`. Standardadresse ist `http://127.0.0.1:3000`.

## Endpunkte

| Route | Funktion |
| --- | --- |
| `POST /ai/triage` | Ticket mit Structured Output kategorisieren |
| `POST /ai/triage-compatible` | Ticket über das OpenAI SDK kategorisieren |
| `POST /ai/reply` | Antwort anhand von Shopregeln erzeugen |
| `POST /ai/reply/stream` | Antwort als Server-Sent Events senden |
| `POST /ai/reply/tools` | Status zu einer oder mehreren Bestellungen abfragen |

Alle Routen erwarten JSON mit dem Feld `text`. Beispiel für `POST /ai/reply/tools`:

```json
{
  "text": "Welchen Status haben die Bestellungen ORD-1042 und ORD-1043?"
}
```

Die Route gibt bei Erfolg `{ "answer": "..." }` zurück. Das Tool kennt `ORD-1042` und `ORD-1043`. Bei einer unbekannten Bestellung kann die Antwort die fehlende Information erklären. Im Terminal stehen Tool-Aufrufe und Tokenverbrauch pro Modellaufruf.
