# Deployment auf Infomaniak (Node.js-Webhosting)

Dieser Fork nutzt MariaDB statt PostgreSQL und speichert Uploads auf der Festplatte.

## Einrichten

1. Im Manager eine MariaDB-Datenbank mit eigenem Benutzer anlegen.
2. Eine Node.js-Site hinzufügen (Node 22 LTS oder neuer) und den Code per Git, SSH oder SFTP ablegen.
3. `.env.example` nach `.env` kopieren, ausfüllen, `chmod 600 .env`.
4. In den Einstellungen der Site eintragen:

   | Feld | Wert |
   | --- | --- |
   | Ausführungsordner | Ordner mit `package.json` |
   | Build-Befehl | `npm ci --include=dev && npm run build` |
   | Startbefehl | `npm start` |
   | Port | beliebig, `next start` übernimmt `PORT` |

5. Nach dem ersten Build einmalig per SSH: `npm run db:deploy && npm run db:seed`.
   Danach `ADMIN_PASSWORD` aus `.env` entfernen.
6. Startinhalt samt Bildern laden (optional, überschreibt die deutsche Seite und sichert den
   bisherigen Stand nach `data/backups`): `npm run db:content`.
7. SSL für die Domain aktivieren und die Site im Dashboard neu starten.

Der Build braucht keine Datenbankverbindung, aber Internetzugang (Google Fonts).

## Update

Code aktualisieren, neu bauen, `npm run db:deploy`, Site neu starten.

## Channel-Sync

Falls Channels genutzt werden, alle 15 Minuten als geplante Aufgabe:
`cd /PFAD/ZUM/PROJEKT && npm run cron:sync`

## Backup

Datenbank, `UPLOAD_DIR` und `.env` sichern. Ohne `ENCRYPTION_KEY` sind gespeicherte
Channel-Zugangsdaten nicht mehr lesbar.

## Passwort zurücksetzen

`ADMIN_PASSWORD='…' ADMIN_RESET=1 npm run db:seed`

## Rate-Limit prüfen

Login und Buchungsformular sind pro IP begrenzt, anhand des letzten Eintrags in
`X-Forwarded-For`. Setzt der Proxy den Header nicht, teilen sich alle Besucher ein Limit.
