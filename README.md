# QoL-Utils

Eine wachsende Sammlung kleiner Quality-of-Life-Tools als statische Web-App — kein Server, kein Build-Schritt.

## Nutzen

Einfach `index.html` im Browser öffnen. Für zuverlässigen Zugriff auf die Zwischenablage (Copy/Paste-Buttons) empfiehlt sich ein lokaler Server statt `file://`, z. B.:

```bash
npx serve .
# oder
python3 -m http.server
```

## Tools

- **Scharf-S-Finder** — findet alle `ß` in eingefügtem Text, markiert sie und ersetzt sie optional durch `ss` (z. B. für Schweizer Rechtschreibung).

## Neues Tool hinzufügen

1. Neue Datei unter `js/tools/<tool-id>.js` anlegen. Sie muss ein Objekt exportieren mit:
   - `id`: eindeutiger String (wird als URL-Hash genutzt)
   - `name`: Anzeigename in der Sidebar
   - `description`: kurze Beschreibung
   - `mount(container)`: baut die UI in `container` und hängt die Event-Listener ein
2. In `js/tools/index.js` importieren und ins `tools`-Array einreihen.

Das war's — die Sidebar-Navigation und das Routing übernimmt `js/app.js` automatisch.

## Struktur

```
index.html          Shell-Seite (Sidebar + Main-Bereich)
css/styles.css       Styling, hell/dunkel via prefers-color-scheme
js/app.js            Navigation & Routing (URL-Hash -> Tool)
js/tools/index.js     Tool-Registry
js/tools/*.js         Einzelne Tools
```
