# Coding Standards

## JavaScript – Funktionen und Module

- Funktionen werden grundsätzlich als benannte Arrow Functions mit `const` definiert.
- Anonyme exportierte Funktionen werden vermieden.
- Exporte stehen am Ende der Datei.
- Module mit einem öffentlichen Service oder Controller verwenden `export default`.
- Module mit mehreren öffentlichen Funktionen oder Objekten verwenden Named Exports (`export { ... }`).
- Klassen werden mit `class` definiert.
- Bestehender Code wird bei Änderungen schrittweise an diese Standards angepasst.

## Modulstruktur

- Controller sind für die Verarbeitung von HTTP-Anfragen und HTTP-Antworten zuständig.
- Services enthalten wiederverwendbare Geschäftslogik.
- Worker verarbeiten Hintergrundaufgaben und verwenden bestehende Services.
- Queues verwalten Hintergrundaufgaben über BullMQ.
- Konfigurationswerte werden zentral über `config.js` bereitgestellt.
- Fehler werden an die aufrufende Ebene weitergegeben. Controller verwenden die zentrale Express-Fehlerbehandlung.
