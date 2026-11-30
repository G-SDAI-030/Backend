# Frontend

Die Getränke App nutzt React und Vite. Du kannst Getränke ansehen, dich registrieren und anmelden und deine Getränke verwalten.

## Start

Starte den Auth Server und die Drinks API wie in der [Anleitung zum Projekt](../README.md#setup-und-start). Führe in diesem Ordner `npm ci` und anschließend `npm run dev` aus. Öffne `http://127.0.0.1:5173`.

Vite leitet `/auth` an Port `3001` und `/drinks` an Port `3000` weiter. Für diese Pfade verwendet das Frontend die Standardwerte. Falls du sie ändern willst, kopiere `.env.example` als `.env` und passe die URLs an.

## Anmeldung und Getränke

Das Frontend speichert den Access Token in `localStorage` und fragt damit das Profil über `GET /auth/me` ab. Wenn ein geschützter Request wegen eines abgelaufenen Access Tokens scheitert, nutzt das Frontend `POST /auth/refresh` und wiederholt den Request mit dem neuen Token. Der Browser sendet den Refresh Cookie bei diesem Aufruf mit.

Die Getränkeliste bleibt auch nach dem Abmelden sichtbar. Das Anlegen setzt eine Anmeldung voraus. Auf der Detailseite können Besitzer und Admins Getränke auf die Karte setzen, von der Karte nehmen und löschen. Auf der Karte stehende Getränke müssen vor dem Löschen von der Karte genommen werden.
