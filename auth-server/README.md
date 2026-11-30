# Auth Server

Der Auth Server registriert Benutzer und stellt Access Tokens und Refresh Tokens aus. Passwörter und Refresh Tokens werden als Hashes gespeichert.

## Start

Richte MongoDB und die `.env` Datei wie in der [Anleitung zum Projekt](../README.md#setup-und-start) ein. Führe in diesem Ordner `npm ci` und anschließend `npm run dev` aus. Der Auth Server läuft unter `http://127.0.0.1:3001`.

Die Vorlage `.env.example` enthält `MONGO_URI`, `PORT` und `ACCESS_TOKEN_SECRET`. Verwende denselben Schlüssel wie in der Drinks API.

## Requests

Sende an `POST /auth/register` und `POST /auth/login` einen JSON Body mit `email` und `password`. Der Server gibt einen 15 Minuten gültigen Access Token als `accessToken` zurück und setzt den `HttpOnly` Cookie `refreshToken`.

Im lokalen Setup leitet Vite die Requests des Frontends an `/auth` an diesen Dienst weiter. Der Browser speichert den Cookie und sendet ihn bei Refresh und Logout mit.

`POST /auth/refresh` liest den Cookie und ersetzt beide Tokens. Mit `GET /auth/me` und einem gültigen Bearer Token rufst du ID, E Mail Adresse und Rollen des angemeldeten Benutzers ab.

Neue Konten erhalten die Rolle `user`. Der Access Token enthält die Benutzer ID und die Rollen, die die Drinks API für ihre Berechtigungsprüfung verwendet.

`DELETE /auth/logout` verwendet den Refresh Cookie, um den gespeicherten Refresh Token zu löschen, und entfernt den Cookie. Ein bereits ausgestellter Access Token bleibt bis zu seinem Ablauf gültig.

Die Controller liegen in `src/controllers/authController.ts`. Die Token Funktionen liegen in `src/auth/tokens.ts`. Der Auth Server nutzt die Datenbank `drinks`.
