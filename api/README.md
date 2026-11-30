# Drinks API

Die API verwaltet Getränke mit Express, Mongoose und Zod. Sie prüft Access Tokens für POST, PATCH und DELETE.

## Start

Richte MongoDB und die `.env` Datei wie in der [Anleitung zum Projekt](../README.md#setup-und-start) ein. Führe in diesem Ordner `npm ci` und anschließend `npm run dev` aus. Die API läuft unter `http://127.0.0.1:3000`.

Die Vorlage `.env.example` enthält `MONGO_URI`, `PORT` und `ACCESS_TOKEN_SECRET`. Verwende denselben Schlüssel wie im Auth Server.

## Requests

`GET /drinks` und `GET /drinks/:id` sind öffentlich. Für `POST /drinks`, `PATCH /drinks/:id/menu` und `DELETE /drinks/:id` sendest du den Access Token als `Authorization: Bearer <accessToken>`.

Die Middleware in `src/middleware/requireAccessToken.ts` verifiziert den Access Token und stellt die geprüfte Benutzer ID und Rollen in `req.user` bereit. Bei Fehlern gibt die API `401` mit einem Code für ein fehlendes, ungültiges oder abgelaufenes Token zurück.

Beim Anlegen speichert die API `req.user.id` als `ownerId`. Bei PATCH und DELETE vergleicht die Regel `self` in `src/middleware/authorize.ts` diese ID mit der ID des angemeldeten Benutzers. Benutzer mit der Rolle `admin` dürfen jedes Getränk bearbeiten. Fehlt die Berechtigung, antwortet die API mit `403`.

Bei Getränken mit Besitzer enthält die JSON Antwort auch `ownerId`. Das Frontend zeigt anhand dieser ID und der Benutzerrolle die Buttons zum Ändern und Löschen. Im lokalen Setup gehen diese Requests über den Vite Proxy für `/drinks` an die API.

Die Verbindungsoption in `src/db.ts` wählt die Datenbank `drinks`.
