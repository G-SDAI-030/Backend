# Drinks API

Die API verwaltet Getränke mit Express, Mongoose und Zod. Sie prüft Access Tokens für POST, PATCH und DELETE.

## Start

Richte MongoDB und die `.env` Datei wie in der [Anleitung zum Projekt](../README.md#setup-und-start) ein. Führe in diesem Ordner `npm ci` und anschließend `npm run dev` aus. Die API läuft unter `http://127.0.0.1:3000`.

Die Vorlage `.env.example` enthält `MONGO_URI`, `PORT` und `ACCESS_TOKEN_SECRET`. Verwende denselben Schlüssel wie im Auth Server.

## Requests

`GET /drinks` und `GET /drinks/:id` sind öffentlich. Für `POST /drinks`, `PATCH /drinks/:id/menu` und `DELETE /drinks/:id` sendest du den Access Token als `Authorization: Bearer <accessToken>`.

Die Middleware in `src/middleware/requireAccessToken.ts` prüft das Token. Die Verbindungsoption in `src/db.ts` wählt die Datenbank `drinks`.
