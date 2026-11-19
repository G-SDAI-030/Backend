# Drinks API

## Setup und Start

Voraussetzung ist Node.js 26. Öffne ein Terminal im Projektordner und führe die folgenden Befehle aus.

```bash
npm ci
npm run dev
```

Der Server läuft unter `http://localhost:3000`. Mit `Ctrl+C` beendest du ihn. Nach Änderungen am Code startest du ihn neu.

## Endpunkte

| Methode | Pfad          | Antwort bei Erfolg                       |
| ------- | ------------- | ---------------------------------------- |
| GET     | `/drinks`     | `200` mit allen Getränken als JSON Array |
| GET     | `/drinks/:id` | `200` mit dem gefundenen Getränk         |
| POST    | `/drinks`     | `201` mit dem neu angelegten Getränk     |
| DELETE  | `/drinks/:id` | `204` mit leerem Response Body           |

Ersetze `:id` durch die ID eines Getränks, zum Beispiel `/drinks/605`.

## Mit Postman ausprobieren

1. Sende `GET http://localhost:3000/drinks`, um die vorhandenen Getränke abzurufen.
2. Sende `GET http://localhost:3000/drinks/605`, um Eistee abzurufen.
3. Erstelle einen POST Request an `http://localhost:3000/drinks`. Wähle unter **Body → raw → JSON** diesen Inhalt.

```json
{
  "name": "Mate"
}
```

Die Antwort enthält das neue Getränk mit einer automatisch erzeugten ID. Der `Location` Header enthält den Pfad des Getränks.

4. Kopiere die ID aus der Antwort und verwende sie für `GET http://localhost:3000/drinks/DEINE_ID`.
5. Sende `DELETE http://localhost:3000/drinks/DEINE_ID` und prüfe anschließend mit `GET /drinks`, ob das Getränk aus der Liste entfernt wurde.

Ein GET Request für ein unbekanntes Getränk liefert `404`. Auch unbekannte Routen liefern `404`. DELETE antwortet mit `204`, selbst wenn die angegebene ID bereits fehlt.

## Daten

Beim Serverstart enthält die Liste Wasser mit der ID `604` und Eistee mit der ID `605`. Die Getränke werden in einem Array im Arbeitsspeicher gespeichert. Nach einem Neustart wird diese Ausgangsliste wiederhergestellt.

## Weitere Befehle

| Befehl              | Funktion                                                |
| ------------------- | ------------------------------------------------------- |
| `npm run typecheck` | TypeScript Typen prüfen                                 |
| `npm run build`     | JavaScript Dateien im Ordner `dist/` erzeugen           |
| `npm start`         | Projekt bauen und den erzeugten JavaScript-Code starten |
