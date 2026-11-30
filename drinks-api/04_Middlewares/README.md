# Drinks API

Eine HTTP API zur Verwaltung von Getränken mit Express, TypeScript und MongoDB. Mongoose übernimmt das Lesen und Speichern der Getränke.

Die Routen sind in einem Express Router zusammengefasst. Die Controller enthalten die Verarbeitung der Requests und greifen über das Mongoose Model auf die Datenbank zu.

Middleware protokolliert die Requests, setzt Header gegen das Speichern der Antworten im Cache und ergänzt die CORS Konfiguration für ein lokales Frontend.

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

| Methode | Pfad          | Antwort bei Erfolg                       |
| ------- | ------------- | ---------------------------------------- |
| GET     | `/drinks`     | `200` mit allen Getränken als JSON Array |
| GET     | `/drinks/:id` | `200` mit dem gefundenen Getränk         |
| POST    | `/drinks`     | `201` mit dem neu angelegten Getränk     |
| DELETE  | `/drinks/:id` | `204` mit leerem Response Body           |

Ersetze `:id` durch die `_id` eines gespeicherten Getränks.

## Mit Postman ausprobieren

1. Sende `GET http://localhost:3000/drinks`, um die gespeicherten Getränke abzurufen. Eine leere Collection liefert `[]`.
2. Erstelle einen POST Request an `http://localhost:3000/drinks`. Wähle unter **Body → raw → JSON** diesen Inhalt.

```json
{
  "name": "Mate"
}
```

Die Antwort enthält das neue Getränk mit seiner `_id`. Der `Location` Header enthält den Pfad des Getränks.

3. Kopiere die `_id` aus der Antwort und verwende sie für `GET http://localhost:3000/drinks/DEINE_ID`.
4. Sende `DELETE http://localhost:3000/drinks/DEINE_ID` und prüfe anschließend mit `GET /drinks`, ob das Getränk aus der Liste entfernt wurde.

Verwende für die einzelnen Getränke eine gültige MongoDB ObjectId. Ein GET Request für eine gültige ID ohne passenden Eintrag liefert `404`. Auch unbekannte Routen liefern `404`. DELETE antwortet mit `204`, selbst wenn zu einer gültigen ID bereits kein Eintrag mehr existiert.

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

| Datei                                | Aufgabe                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `src/App.ts` | Express und globale Middleware einrichten, Router einbinden und Server starten |
| `src/routes/drinkRoutes.ts`          | HTTP Methoden und Pfade mit den Controllern verbinden                        |
| `src/controllers/drinkController.ts` | Requests verarbeiten und Antworten senden                                    |
| `src/models/Drink.ts`                | Mongoose Schema und Model für Getränke definieren                            |
| `src/db.ts`                          | Verbindung mit MongoDB herstellen                                            |
| `src/middleware/requestLogger.ts` | Zeitpunkt, Methode und Pfad jedes Requests im Terminal ausgeben |
| `src/middleware/preventCaching.ts` | Den Header `Cache-Control: no-store` setzen |

Der Router wird in `src/App.ts` unter `/drinks` eingebunden. Der Pfad `/:id` im Router gehört deshalb zum Endpunkt `/drinks/:id`.

## Weitere Befehle

| Befehl              | Funktion                                                |
| ------------------- | ------------------------------------------------------- |
| `npm run typecheck` | TypeScript Typen prüfen                                 |
| `npm run build`     | JavaScript Dateien im Ordner `dist/` erzeugen           |
| `npm start`         | Projekt bauen und den erzeugten JavaScript Code starten |
