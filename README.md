# QoL-Utils

Eine wachsende Sammlung kleiner Quality-of-Life-Tools als statische Web-App — kein Server, kein Build-Schritt.

## Nutzen

Einfach `index.html` im Browser öffnen. Für zuverlässigen Zugriff auf die Zwischenablage (Copy/Paste-Buttons) empfiehlt sich ein lokaler Server statt `file://`, z. B.:

```bash
npx serve .
# oder
python3 -m http.server
```

Für Google Fonts (Manrope, JetBrains Mono) ist beim ersten Laden eine Internetverbindung nötig.

## Tools

- **Scharf-S-Finder** — findet alle `ß` in eingefügtem Text, markiert sie und ersetzt sie optional durch `ss` (z. B. für Schweizer Rechtschreibung).
- **Markup-Checker** — prüft JSON auf gültige Syntax und JSON/YAML auf konsistente Einrückung, mit Zeilennummern pro Treffer und Ein-Klick-Formatierung für gültiges JSON.

## Neues Tool hinzufügen

1. Neue Datei unter `js/tools/<tool-id>.js` anlegen. Sie muss ein Objekt exportieren mit:
   - `id`: eindeutiger String (wird als URL-Hash genutzt)
   - `name`: Anzeigename in Grid/Sidescroll
   - `icon`: SVG-String, z. B. aus `js/icons.js` (`icons.search()` etc.) oder ein neues Icon dort ergänzen
   - `description`: kurze Beschreibung für Karte/Kachel
   - `mount(container)`: baut die UI in `container` und hängt die Event-Listener ein
2. In `js/tools/index.js` importieren und ins `tools`-Array einreihen.

Die Sidebar-Navigation gibt es nicht mehr — Home zeigt stattdessen ein Grid oder eine Xbox-360-artige Sidescroll-Ansicht (umschaltbar, per `localStorage` gemerkt); beide werden automatisch aus der Registry gespeist.

## Struktur

```
index.html              Shell-Seite (Topbar + Main-Bereich)
css/styles.css           Design-System: Farben, Typo (Manrope/JetBrains Mono), Komponenten
js/app.js                Home (Grid/Sidescroll) & Tool-Routing (URL-Hash -> Tool)
js/icons.js              Zentrale SVG-Icon-Bibliothek
js/tools/index.js        Tool-Registry
js/tools/*.js            Einzelne Tools
```
