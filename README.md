# Drinks API

Eine HTTP API zur Verwaltung von Getränken mit Express, TypeScript und MongoDB. Mongoose übernimmt das Lesen und Speichern der Getränke.

## Setup und Start

Voraussetzungen sind Node.js 26 und ein erreichbarer MongoDB Server.

Öffne ein Terminal im Projektordner und installiere die Abhängigkeiten.

```bash
npm ci
```

Erstelle im Projektordner eine Datei namens `.env`. Trage die Verbindungsadresse deiner MongoDB Instanz ein. Für einen lokalen Server mit Standardkonfiguration kannst du folgende Werte verwenden.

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

## Daten

Die Anwendung verwendet die Datenbank `drinks` und die Collection `drinks`. Der Datenbankname ist in `src/db.ts` festgelegt. Die Getränke bleiben nach einem Neustart der API gespeichert.

## Weitere Befehle

| Befehl              | Funktion                                                |
| ------------------- | ------------------------------------------------------- |
| `npm run typecheck` | TypeScript Typen prüfen                                 |
| `npm run build`     | JavaScript Dateien im Ordner `dist/` erzeugen           |
| `npm start`         | Projekt bauen und den erzeugten JavaScript Code starten |
