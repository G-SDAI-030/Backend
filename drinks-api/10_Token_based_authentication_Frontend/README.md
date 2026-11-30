# Drinks App

Eine Web App zur Verwaltung von Getränken mit React, Express, TypeScript und MongoDB.

Der Auth Server meldet Benutzer an und stellt Tokens aus. Im Frontend kannst du Getränke ansehen, anlegen und verwalten. Die Drinks API prüft bei schreibenden Requests den Access Token. Änderungen und Löschungen sind dem Besitzer eines Getränks oder einem Admin erlaubt.

## Setup und Start

Voraussetzungen sind Node.js 26 und ein erreichbarer MongoDB Server.

Installiere die Abhängigkeiten aus dem Projektordner.

```bash
npm --prefix auth-server ci
npm --prefix api ci
npm --prefix frontend ci
```

Kopiere in `auth-server/` und `api/` jeweils `.env.example` als `.env`, falls die Datei dort noch fehlt. Für einen lokalen MongoDB Server ohne Anmeldung kannst du die vorgegebene `MONGO_URI` verwenden. Für Atlas oder einen Server mit Anmeldung trägst du jeweils deine Verbindungsadresse ein. Der verwendete MongoDB Benutzer braucht Zugriff auf die Datenbank `drinks`.

Erzeuge einen Schlüssel für die Access Tokens.

```bash
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Trage **denselben Wert** in beide `.env` Dateien unter `ACCESS_TOKEN_SECRET` ein. Der Auth Server signiert die Tokens damit und die API prüft die Signatur.

Starte MongoDB, falls du es lokal nutzt. Öffne anschließend für jede App ein Terminal im angegebenen Ordner und führe dort `npm run dev` aus.

| App         | Ordner         | Adresse                 |
| ----------- | -------------- | ----------------------- |
| Auth Server | `auth-server/`  | `http://127.0.0.1:3001` |
| Drinks API  | `api/`          | `http://127.0.0.1:3000` |
| Frontend    | `frontend/`     | `http://127.0.0.1:5173` |

Öffne das Frontend unter `http://127.0.0.1:5173`. Vite leitet `/auth` an den Auth Server und `/drinks` an die Drinks API weiter. Für das Frontend reichen dabei die Standardwerte aus `frontend/src/config.ts`.

Mit `Ctrl+C` beendest du die jeweilige App.

## Im Browser ausprobieren

1. Öffne das Frontend. Die Getränkeliste und die Detailseiten sind öffentlich.
2. Registriere dich oder melde dich an. Wähle anschließend **Drink anlegen** und speichere ein Getränk.
3. Setze das Getränk auf seiner Detailseite auf die Karte und nimm es wieder herunter.
4. Melde dich ab und öffne das Getränk erneut. Es bleibt sichtbar. Melde dich mit einem zweiten Konto an, um zu prüfen, dass die Buttons zum Ändern und Löschen für dieses Konto fehlen.
5. Melde dich wieder mit dem ersten Konto an. Auf der Detailseite kannst du das Getränk jetzt löschen.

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

Die API speichert den Namen als `Mate` und gibt `_id`, `name`, `onMenu` und `ownerId` zurück. Der `Location` Header enthält den Pfad des Getränks.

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

Getränke, die vor der Autorisierung angelegt wurden, haben keine `ownerId`. Sie bleiben lesbar. Bei diesen Einträgen darf nur ein Admin Änderungen vornehmen oder sie löschen.

## Projektstruktur

| Ordner                               | Aufgabe                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| [api](api/README.md)                 | Getränke verwalten, Access Tokens und Berechtigungen prüfen                  |
| [auth-server](auth-server/README.md) | Benutzer anmelden, Tokens ausstellen, das eigene Profil abrufen und abmelden |
| [frontend](frontend/README.md)       | Getränke im Browser anzeigen und verwalten                                 |

Mit `npm run build` baust du die jeweilige App. In `api/` und `auth-server/` kannst du zusätzlich mit `npm run typecheck` die TypeScript Typen prüfen. Mit `npm start` startest du den jeweiligen Backend Dienst.
