# Drinks API

Eine HTTP API zur Verwaltung von Getränken mit Express, TypeScript und MongoDB. Mongoose übernimmt das Lesen und Speichern der Getränke. Zod prüft die Eingaben und die Ausgabe der Getränkedaten.

Das Projekt besteht aus zwei Diensten. Der Auth Server registriert Benutzer, prüft die Anmeldung und stellt Tokens aus. Die Drinks API liest und ändert Getränke. Bei schreibenden Requests prüft sie die Signatur und die Claims des Access Tokens und macht die geprüfte Benutzer ID und Rollen über `req.user` verfügbar. Beim Anlegen speichert die API diese Benutzer ID als `ownerId`.

## Setup und Start

Voraussetzungen sind Node.js 26 und ein erreichbarer MongoDB Server.

Installiere die Abhängigkeiten beider Dienste aus dem Projektordner.

```bash
npm --prefix auth-server ci
npm --prefix api ci
```

Kopiere in `auth-server/` und `api/` jeweils `.env.example` als `.env`, falls die Datei dort noch fehlt. Für einen lokalen MongoDB Server ohne Anmeldung kannst du die vorgegebene `MONGO_URI` verwenden. Für Atlas oder einen Server mit Anmeldung trägst du jeweils deine Verbindungsadresse ein. Der verwendete MongoDB Benutzer braucht Zugriff auf die Datenbank `drinks`.

Erzeuge einen Schlüssel für die Access Tokens.

```bash
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Trage **denselben Wert** in beide `.env` Dateien unter `ACCESS_TOKEN_SECRET` ein. Der Auth Server signiert die Tokens damit und die API prüft die Signatur.

Starte MongoDB, falls du es lokal nutzt. Öffne anschließend für jeden Dienst ein Terminal im angegebenen Ordner und führe dort `npm run dev` aus.

| Dienst      | Ordner         | Adresse                 |
| ----------- | -------------- | ----------------------- |
| Auth Server | `auth-server/` | `http://127.0.0.1:3001` |
| Drinks API  | `api/`         | `http://127.0.0.1:3000` |

Mit `Ctrl+C` beendest du den jeweiligen Dienst. Nach Änderungen startest du ihn neu.

## Endpunkte

### Auth Server

| Methode | Pfad             | Antwort bei Erfolg                                                            |
| ------- | ---------------- | ----------------------------------------------------------------------------- |
| POST    | `/auth/register` | `201` mit Access Token und Refresh Cookie                                     |
| POST    | `/auth/login`    | `200` mit Access Token und Refresh Cookie                                     |
| POST    | `/auth/refresh`  | `200` mit neuem Access Token und neuem Refresh Cookie                         |
| GET     | `/auth/me`       | `200` mit ID, E Mail Adresse und Rollen für den Benutzer aus dem Access Token |
| DELETE  | `/auth/logout`   | `200` mit einer Bestätigung und einem Header zum Löschen des Refresh Cookies  |

### Drinks API

| Methode | Pfad               | Zugriff                              | Antwort bei Erfolg                       |
| ------- | ------------------ | ------------------------------------ | ---------------------------------------- |
| GET     | `/drinks`          | Öffentlich                           | `200` mit allen Getränken als JSON Array |
| GET     | `/drinks/:id`      | Öffentlich                           | `200` mit dem gefundenen Getränk         |
| POST    | `/drinks`          | Mit Access Token                     | `201` mit dem neu angelegten Getränk     |
| PATCH   | `/drinks/:id/menu` | Besitzer oder Admin mit Access Token | `200` mit dem aktualisierten Getränk     |
| DELETE  | `/drinks/:id`      | Besitzer oder Admin mit Access Token | `204` mit leerem Response Body           |

Ersetze `:id` durch die `_id` eines gespeicherten Getränks. Die ID muss aus 24 Hexzeichen bestehen. Neue Getränke haben `onMenu: false`. Solange ein Getränk auf der Karte steht, lässt es sich nicht löschen.

## Mit Postman ausprobieren

1. Sende `GET http://127.0.0.1:3000/drinks`. Eine leere Collection liefert `[]`.
2. Sende `POST http://127.0.0.1:3001/auth/register`. Wähle unter **Body → raw → JSON** einen Body wie diesen. Verwende die Daten nur für das lokale Beispiel. Falls das Konto schon existiert, melde dich in Schritt 3 direkt an.

```json
{
  "email": "demo@example.com",
  "password": "DemoPasswort123"
}
```

3. Melde dich mit denselben Daten über `POST http://127.0.0.1:3001/auth/login` an. Kopiere `accessToken` aus der JSON Antwort.
4. Sende `GET http://127.0.0.1:3001/auth/me` mit dem Access Token unter **Authorization → Bearer Token**. Du erhältst `id`, `email` und `roles` des angemeldeten Benutzers.
5. Sende `POST http://127.0.0.1:3000/drinks` mit dem folgenden Body. Ohne Token antwortet die API mit `401`. Wähle dann im Tab **Authorization** den Typ **Bearer Token**, trage den Access Token ein und sende erneut. Die API antwortet mit `201`.

```json
{
  "name": "  Mate  "
}
```

Die API speichert den Namen als `Mate` und gibt `_id`, `name` und `onMenu` zurück. Der `Location` Header enthält den Pfad des Getränks.

6. Registriere einen zweiten Benutzer mit einer anderen E Mail Adresse oder melde dich mit einem zweiten Konto an. Sende `PATCH /drinks/:id/menu` mit der ID des gerade angelegten Getränks, dem Body `{"onMenu": true}` und dem Access Token des zweiten Benutzers. Die API antwortet mit `403`.
7. Melde dich wieder mit dem ersten Konto an und wiederhole PATCH mit dessen Access Token. Die API antwortet mit `200`. Ein anschließendes `DELETE /drinks/:id` mit demselben Token liefert `409`, weil das Getränk auf der Karte steht. Setze `onMenu` mit PATCH auf `false` und lösche das Getränk erneut. Die API antwortet mit `204`.
8. Sende `POST http://127.0.0.1:3001/auth/refresh` ohne JSON Body. Postman kann den bei Anmeldung gespeicherten Cookie `refreshToken` automatisch mitsenden. Verwende bei Anmeldung und Refresh denselben Host. Kopiere den neuen Access Token aus der Antwort für weitere Requests an die Drinks API.
9. Sende `DELETE http://127.0.0.1:3001/auth/logout` mit dem Refresh Cookie. Der Auth Server löscht den gespeicherten Refresh Token und lässt den Cookie entfernen. Ein erneuter Request an `/auth/refresh` liefert danach `401`.

Ein bereits ausgestellter Access Token bleibt nach dem Logout bis zu seinem Ablauf gültig. Ein Access Token gilt 15 Minuten.

## Validierung und Fehler

| Request oder Situation                                                                                                    | Status |
| ------------------------------------------------------------------------------------------------------------------------- | ------ |
| Ungültige ID, leerer Getränkename, zusätzlicher Body Eintrag oder `onMenu` als String                                     | `400`  |
| Ungültige E Mail Adresse oder Passwort außerhalb der erlaubten Länge                                                      | `400`  |
| Fehlender, ungültiger oder abgelaufener Access Token bei `/auth/me` oder bei einem schreibenden Request an die Drinks API | `401`  |
| Falsche Anmeldedaten oder fehlender oder ungültiger Refresh Cookie                                                        | `401`  |
| PATCH oder DELETE ohne Berechtigung für das Getränk                                                                       | `403`  |
| GET, PATCH oder DELETE mit einer gültigen ID ohne passenden Eintrag                                                       | `404`  |
| Doppelte Registrierung oder Getränk beim Löschen noch auf der Karte                                                       | `409`  |

Zod lehnt zusätzliche Felder ab. Der Name eines Getränks darf nach dem Entfernen äußerer Leerzeichen nicht leer sein. `onMenu` erwartet den Boolean Wert `true` oder `false` ohne Anführungszeichen. Das Passwort muss mindestens acht Zeichen haben und darf in UTF-8 höchstens 72 Bytes belegen. Zod Fehler enthalten eine `message` und eine Liste mit `issues`.

Bei einem Access Token Fehler liefert der jeweilige Dienst zusätzlich zur `message` einen `code`. `ACCESS_TOKEN_REQUIRED` steht für einen fehlenden oder falsch aufgebauten Bearer Header, `ACCESS_TOKEN_INVALID` für ein ungültiges Token und `ACCESS_TOKEN_EXPIRED` für ein abgelaufenes Token.

## Daten

Beide Dienste verwenden die MongoDB Datenbank `drinks`. Die API speichert ihre Getränke in der Collection `drinks`. Der Auth Server speichert Benutzer in `drinks_auth_users` und die Hashes der Refresh Tokens in `drinks_auth_refresh_tokens`.

Getränke aus früheren Branches haben noch keine `ownerId`. Sie bleiben lesbar. Bei diesen Einträgen darf nur ein Admin Änderungen vornehmen oder sie löschen.

## Projektstruktur

| Ordner                               | Aufgabe                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| [api](api/README.md)                 | Getränke verwalten, Access Tokens und Berechtigungen prüfen                  |
| [auth-server](auth-server/README.md) | Benutzer anmelden, Tokens ausstellen, das eigene Profil abrufen und abmelden |

In jedem Dienst kannst du mit `npm run typecheck` die TypeScript Typen prüfen und mit `npm run build` die JavaScript Dateien in `dist/` erzeugen. Mit `npm start` startest du den gebauten Dienst.
