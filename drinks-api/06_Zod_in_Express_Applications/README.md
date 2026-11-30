# Drinks API

Eine HTTP API zur Verwaltung von Getränken mit Express, TypeScript und MongoDB. Mongoose übernimmt das Lesen und Speichern der Getränke. Zod prüft die Eingaben und die Ausgabe der Getränkedaten.

Die Routen sind in einem Express Router zusammengefasst. Die Controller enthalten die Verarbeitung der Requests und greifen über das Mongoose Model auf die Datenbank zu. Eine zentrale Middleware verarbeitet Fehler und sendet eine passende Antwort mit Statuscode und Fehlermeldung.

## Setup und Start

Voraussetzungen sind Node.js 26 und ein erreichbarer MongoDB Server.

Öffne ein Terminal im Projektordner und installiere die Abhängigkeiten.

```bash
npm ci
```

Kopiere `.env.example` als `.env` in den Projektordner. Trage dort die Verbindungsadresse deiner MongoDB Instanz ein. Für einen lokalen Server mit Standardkonfiguration kannst du folgende Werte verwenden.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017
PORT=3000
```

Für Atlas oder eine MongoDB Instanz mit Anmeldung verwendest du deine passende Verbindungsadresse als `MONGO_URI`.

Starte MongoDB und anschließend die API.

```bash
npm run dev
```

Die API verbindet sich zuerst mit MongoDB und läuft anschließend unter `http://localhost:3000`. Mit `Ctrl+C` beendest du sie. Nach Änderungen am Code startest du sie neu.

## Endpunkte

| Methode | Pfad | Antwort bei Erfolg |
| --- | --- | --- |
| GET | `/drinks` | `200` mit allen Getränken als JSON Array |
| GET | `/drinks/:id` | `200` mit dem gefundenen Getränk |
| POST | `/drinks` | `201` mit dem neu angelegten Getränk |
| PATCH | `/drinks/:id/menu` | `200` mit dem aktualisierten Getränk |
| DELETE | `/drinks/:id` | `204` mit leerem Response Body |

Ersetze `:id` durch die `_id` eines gespeicherten Getränks. Die ID muss aus 24 Hexzeichen bestehen. Neue Getränke erhalten standardmäßig `onMenu: false`. Mit PATCH legst du fest, ob ein Getränk auf der Getränkekarte steht. Solange `onMenu` den Wert `true` hat, kann es nicht gelöscht werden.

## Mit Postman ausprobieren

1. Sende `GET http://localhost:3000/drinks`, um die gespeicherten Getränke abzurufen. Eine leere Collection liefert `[]`.
2. Erstelle einen POST Request an `http://localhost:3000/drinks`. Wähle unter **Body → raw → JSON** diesen Inhalt.

```json
{
  "name": "  Mate  "
}
```

Die Leerzeichen am Anfang und Ende werden entfernt. Gespeichert wird `Mate`. Die Antwort enthält die Felder `_id`, `name` und `onMenu`. `_id` ist ein String. Der `Location` Header enthält den Pfad des Getränks.

3. Kopiere die `_id` aus der Antwort und verwende sie für `GET http://localhost:3000/drinks/DEINE_ID`.
4. Sende `PATCH http://localhost:3000/drinks/DEINE_ID/menu` mit diesem JSON Body, um das Getränk auf die Karte zu setzen.

```json
{
  "onMenu": true
}
```

5. Sende `DELETE http://localhost:3000/drinks/DEINE_ID`. Du erhältst `409`, weil das Getränk noch auf der Karte steht. Es bleibt gespeichert.
6. Sende denselben PATCH Request mit diesem JSON Body.

```json
{
  "onMenu": false
}
```

7. Sende den DELETE Request erneut. Jetzt erhältst du `204` ohne Response Body.
8. Rufe dieselbe ID mit GET ab. Die API antwortet mit `404`, weil das Getränk gelöscht wurde.

Verwende für `onMenu` die Boolean Werte `true` oder `false` ohne Anführungszeichen. `"true"` ist ein String und wird mit `400` abgelehnt.

## Validierung

| Eingabe | Regel |
| --- | --- |
| `name` beim Erstellen | Muss ein String sein und nach dem Entfernen äußerer Leerzeichen mindestens ein Zeichen enthalten |
| `onMenu` beim Ändern | Muss der Boolean Wert `true` oder `false` sein |
| `id` im Pfad | Muss aus 24 Hexzeichen bestehen |
| Zusätzliche Felder im JSON Body | Werden bei POST und PATCH abgelehnt |

Probiere zum Beispiel einen POST Request mit diesem Body. Die Antwort ist `400`, weil `price` nicht zum Schema gehört.

```json
{
  "name": "Mate",
  "price": 3
}
```

Die TypeScript Typen für die Eingaben und die Ausgabe werden mit `z.infer` aus den Zod Schemas abgeleitet. Der Serializer wählt die Felder `_id`, `name` und `onMenu` für die Antwort aus, wandelt die ObjectId in einen String um und prüft die Ausgabe. Interne Mongoose Felder wie `__v` werden nicht mitgesendet.

## Fehler ausprobieren

| Request oder Situation | Status |
| --- | --- |
| GET mit einer ungültigen ID, zum Beispiel `/drinks/abc` | `400` |
| POST mit leerem JSON Objekt `{}` oder einem Namen nur aus Leerzeichen | `400` |
| POST oder PATCH mit zusätzlichen Feldern | `400` |
| PATCH mit fehlendem `onMenu` oder einem anderen Typ als Boolean | `400` |
| Ungültiges JSON im Request Body | `400` |
| GET oder PATCH mit einer gültigen ID ohne passenden Eintrag | `404` |
| Unbekannte Route, zum Beispiel `/unbekannt` | `404` |
| DELETE für ein Getränk mit `onMenu: true` | `409` |
| Request Body überschreitet das Größenlimit des JSON Parsers | `413` |
| Nicht unterstützte Zeichenkodierung oder Komprimierung des Request Bodys | `415` |

Zod Fehler enthalten eine `message` und eine Liste mit `issues`. Ein POST Request mit `{"name":"   "}` liefert zum Beispiel:

```json
{
  "message": "Ungültige Eingabedaten.",
  "issues": [
    {
      "field": "name",
      "message": "Name darf nicht leer sein."
    }
  ]
}
```

Andere Fehlerantworten enthalten eine `message`, zum Beispiel beim Löschen eines Getränks auf der Karte:

```json
{
  "message": "Nimm den Drink zuerst von der Getränkekarte."
}
```

DELETE antwortet mit `204`, wenn zu einer gültigen ID bereits kein Eintrag mehr existiert. Unerwartete Fehler werden mit `500` und der Meldung `Interner Serverfehler.` beantwortet.

## Middleware ausprobieren

Der Request Logger gibt für jeden Request den Zeitpunkt, die HTTP Methode und den Pfad im Terminal aus. Sende zum Beispiel `GET http://localhost:3000/drinks` und prüfe die Ausgabe im Terminal der API.

Öffne in Postman bei der Antwort den Bereich **Headers**. Bei den Getränke Routen findest du `Cache-Control: no-store`. Damit weist die API Clients und Caches an, die Antwort nicht zu speichern.

CORS ist in `src/App.ts` für `http://localhost:5500` eingerichtet. Sende in Postman einen GET Request mit diesem Header:

| Key | Value |
| --- | --- |
| `Origin` | `http://localhost:5500` |

Die Antwort enthält `Access-Control-Allow-Origin: http://localhost:5500`. CORS bestimmt, ob ein Browser dem Frontend Zugriff auf eine Antwort von einer anderen Origin gibt. Postman erzwingt diese Browserregel nicht. CORS ersetzt keine Anmeldung oder Berechtigungsprüfung.

## Daten

Die Anwendung verwendet die Datenbank `drinks` und die Collection `drinks`. Der Datenbankname ist in `src/db.ts` festgelegt. Die Getränke bleiben nach einem Neustart der API gespeichert.

## Projektstruktur

| Datei oder Ordner | Aufgabe |
| --- | --- |
| `src/App.ts` | Express und globale Middleware einrichten, Router einbinden und Server starten |
| `src/routes/drinkRoutes.ts` | HTTP Methoden und Pfade mit den Controllern verbinden |
| `src/controllers/drinkController.ts` | Validierte Eingaben verarbeiten, Daten speichern und Antworten senden |
| `src/middleware/errorHandler.ts` | Fehler in passende Statuscodes und JSON Antworten übersetzen |
| `src/middleware/validateBody.ts` | JSON Body mit dem übergebenen Zod Schema prüfen und aufbereitete Daten weitergeben |
| `src/schemas/drinkSchemas.ts` | Zod Schemas und daraus abgeleitete TypeScript Typen definieren |
| `src/serializers/drinkSerializer.ts` | Getränkedaten für die Antwort aufbereiten und prüfen |
| `src/errors/` | Eigene Fehlerklassen für unbekannte Routen, fehlende Getränke und Getränke auf der Karte |
| `src/models/Drink.ts` | Mongoose Schema und Model für Getränke definieren |
| `src/db.ts` | Verbindung mit MongoDB herstellen |
| `src/middleware/requestLogger.ts` | Zeitpunkt, Methode und Pfad jedes Requests im Terminal ausgeben |
| `src/middleware/preventCaching.ts` | Den Header `Cache-Control: no-store` setzen |

Der Router wird in `src/App.ts` unter `/drinks` eingebunden. Der Pfad `/:id/menu` im Router gehört deshalb zum Endpunkt `/drinks/:id/menu`.

## Weitere Befehle

| Befehl | Funktion |
| --- | --- |
| `npm run typecheck` | TypeScript Typen prüfen |
| `npm run build` | JavaScript Dateien im Ordner `dist/` erzeugen |
| `npm start` | Projekt bauen und den erzeugten JavaScript Code starten |
