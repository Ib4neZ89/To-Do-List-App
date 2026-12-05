# To Do List

Web-App für Listen mit Unterpunkten, läuft im Browser auf PC und Smartphone (als App installierbar).

## Funktionen
- Drei Stile zur Wahl (Menü ⋮ → „🎨 Stil“, je Gerät gemerkt), die sich auf Startseite, Listen, Rubriken und Menüs auswirken:
  - **Karten** (Standard): grüner Kopf, weiße Karten mit Farbstreifen je Liste, Fortschrittsbalken und Vorschau der offenen Punkte
  - **Welle**: Farbverlauf-Kopf mit Welle und Kennzahlen (offen/erledigt/Listen), runde Zeilen mit Fortschrittsring
  - **Dunkel**: dunkles Design mit Neonfarben je Liste und rundem ＋-Knopf
  Jede Liste hat eine eigene Akzentfarbe, die sich in ihrer Ansicht (Kopf, Abhakkreis, Ränder) fortsetzt.
- Mehrere Listen anlegen, umbenennen (Name + Symbol), löschen
- Punkte mit einem Tipp auf den Kreis abhaken; erledigte Punkte landen eingeklappt unter „Erledigt“
- Unterpunkte (z. B. Rezept → Zutaten): Tipp auf den Punkt klappt sie auf, jede Zutat einzeln abhaken.
  Der Kreis des Hauptpunkts zeigt den Fortschritt und hakt mit einem Klick alles ab.
  Sind alle Unterpunkte abgehakt, gilt der Hauptpunkt als erledigt.
- Wichtig-Stern: markierte Punkte stehen oben
- Rezepte/Punkte mit Unterpunkten sind eingeklappt („▸ 9 Unterpunkte · ausklappen“), ausgeklappt mit Schaltfläche „▴ Einklappen“
- Rubriken (bis zu drei Ebenen, angelehnt an Online-Supermärkte, plus eigene): Lebensmittel (Rezepte; Obst & Gemüse › Gemüse, Obst,
  Salat & Kräuter; Molkerei & Eier; Käse, Wurst & Feinkost; Fleisch & Fisch (frisch); Brot & Backwaren; Streichgut; Müsli & Cerealien; Nudeln, Reis &
  Getreide; Konserven & Gläser › Gemüse & Hülsenfrüchte, Obst & Kompott, Sauer Eingelegtes, Fischkonserven, Fleisch & Wurst, Suppen &
  Fertiggerichte; Saucen, Öle & Gewürze; Backzutaten; Tiefkühl; Süßes & Snacks), Getränke (Wasser, Softdrinks & Säfte, Bier, Wein & Sekt,
  Spirituosen, Kaffee/Tee/Kakao), Drogerie & Haushalt (Körperpflege, Gesundheit & Medizin, Putzen & Haushalt, Wäsche, Papier/Folien/Beutel),
  Tabak & Zubehör, Kleidung & Reise, Baumarkt & Werkzeug, Elektrogeräte, Angeln & Camping (Angelzeug, Köder & Futter, Camping & Lager,
  Kleidung & Wetterschutz), Sonstiges. Gruppen und Untergruppen lassen sich ein- und ausklappen; je Ebene ist immer nur eine Gruppe offen (öffnet man eine, schließen sich die anderen derselben Ebene samt Untergruppen).
- Der Katalog ist mit rund 800 typischen Artikeln (geprüft auf Zuordnung und Dopplungen, zu Spezielles weggelassen) vorbefüllt („aus dem Katalog“, noch nicht verwendet); sie erscheinen auch als Vorschläge beim Tippen.
- Was „Dose“, „Glas“, „Konserve“ oder „eingelegt“ im Namen trägt, landet automatisch unter Konserven & Gläser (nie bei frischem Obst/Gemüse).
  Neue Punkte werden per Stichwort einsortiert; ändern über ⋮ → „Rubrik“ (die App merkt sich die Wahl für den Punkt).
- „Erledigt“ zeigt nur die in dieser Liste erledigten Punkte (nach Rubriken).
- Darunter „📖 Katalog“: alle bekannten Punkte aller Listen in allen Rubriken zum Durchstöbern; Antippen (＋) übernimmt
  einen Punkt samt Unterpunkten in die aktuelle Liste. Filter nach Liste: nur Punkte, die in dieser Liste schon vorkamen
  (offen, erledigt oder früher einmal), samt ihrer Rubriken. Der Filter wird je Gerät gemerkt.
- **Favoriten im Katalog:** ♥ neben dem Filter schaltet „Nur Favoriten“ ein; alle anderen Einträge und dadurch leere Rubriken und Gruppen werden ausgeblendet (je Gerät gemerkt). Festlegen über „✎ Auswahl“: Antippen markiert oder entfernt einen Favoriten, „＋ Alle benutzten“ übernimmt alles, was schon einmal in einer Liste stand; einzeln auch über ⋮. Die Favoriten werden mit dem Repo abgeglichen, gelten also auf allen Geräten. Farbe und Form passen sich dem gewählten Stil an.
- Katalog als Kacheln (Icon, darunter die Bezeichnung): auf dem Handy 3 Spalten, am PC mehr – etwa doppelt so viele Einträge je Bildschirm wie als Liste. Antippen übernimmt, ⋮ öffnet das Menü, ✓ = steht offen, ↺ = hier erledigt. Umschalter ▦/☰ neben dem Filter (je Gerät gemerkt).
- Gezeichnete Icons (Ordner `icons/`, 143 Artikel-Motive und 32 Rubrik-Icons `cat-…` als WebP, Zuordnung `ICON_PNG`/`CAT_PNG` in icons.js; fehlende Rubriken behalten ihr Emoji): haben Vorrang vor Emoji, wenn ihr Stichwort mindestens so lang passt; werden vom Service Worker einmal geladen und dann aus dem Cache gezeigt.
- Icons: jede Rubrik und Unterrubrik hat ein Symbol; Punkte und Unterpunkte bekommen ein Symbol per Stichwort (icons.js),
  sonst blass das Rubrik-Symbol. Batterien sind maßstabsgetreu gezeichnet (AA, AAA, C, 9-V-Block, Knopfzelle), damit man
  die Größen vergleichen kann.
- Bekannte Punkte: Alles, was je eingetragen wurde, wird gemerkt (inkl. Unterpunkte eines Rezepts)
  - Beim Eintippen erscheinen Vorschläge: „wieder aufnehmen“ (erledigt auf dieser Liste) oder „übernehmen“ (mit allen Unterpunkten)
  - Suchfeld „Bekannte Punkte suchen“ durchsucht alle bekannten Punkte, „Hinzufügen“ übernimmt in die aktuelle Liste
- Rückgängig nach jedem Abhaken/Löschen
- Sicherung als JSON herunterladen und wieder einspielen (Menü ⋮)
- **Gemeinsamer Speicher im GitHub-Repo:** Die Listen liegen als `todo-daten.json` im Branch `daten` dieses Repos.
  PC und Handy lesen und schreiben diese Datei über die GitHub-API, so lässt sich am PC vorbereiten und am Handy nutzen.
  - Änderungen werden 1,5 s nach der letzten Eingabe gespeichert (ein Commit), alle 30 s und beim Zurückkehren zur App wird abgeglichen.
  - Gleichzeitige Änderungen auf zwei Geräten werden eintragsweise zusammengeführt (jüngere Änderung gewinnt, Löschungen werden 90 Tage gemerkt).
  - Zusätzlich eine lokale Kopie im Browser: Die App startet sofort und funktioniert offline, Änderungen werden nachgeholt.
  - Status oben links bzw. Punkt neben dem Listennamen (grün = abgeglichen); antippen öffnet die Einstellungen.

## Repo als Speicher einrichten (je Gerät einmal)
1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
2. Repository access: **Only select repositories** → `To-Do-List`
3. Permissions → Repository permissions → **Contents: Read and write**
4. In der App: Menü ⋮ (oder Statuspunkt antippen) → „Speicher im GitHub-Repo“ → Token eintragen → Verbinden

Das Token wird nur im Browser des jeweiligen Geräts gespeichert, nie im Repo. Beim ersten Verbinden legt die App den Branch `daten` an.

## Starten
Keine Installation nötig: `index.html` über einen beliebigen Webserver (https) ausliefern und im Browser öffnen.
Auf dem Smartphone über „Zum Startbildschirm hinzufügen“ als App installieren.

## Dateien
`index.html`, `style.css`, `app.js` (gesamte Logik), `sw.js` (Offline-Cache), `manifest.webmanifest`, App-Icon (`icon-32/192/512.png`, `icon-maskable-*.png`, `apple-touch-icon.png`), `icons.js` (Icon-Zuordnung), `icons/` (gezeichnete Icons)
