'use strict';
/* To Do List – Listen, Punkte mit Unterpunkten, bekannte Punkte mit Suche und Vorschlägen.
   Daten: lokale Kopie im localStorage (Schlüssel KEY, sofort verfügbar und offline) und
   gemeinsamer Stand im GitHub-Repo (siehe „Synchronisation“ unten), damit PC und Handy dieselben Listen sehen. */

const KEY = 'todo-app-v1';
const EMOJIS = ['🛒','🍳','🏠','💼','📚','🎁','🧹','🛠️','🌱','💊','🐾','✈️','🎉','💡','📝','⭐'];

const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Rubriken ----------
   Fester Baum (bis 3 Ebenen inkl. der Punkte selbst, z. B. Lebensmittel > Rezepte > Bolognese).
   Jeder Punkt trägt „cat“ (id der Rubrik); bekannte Punkte merken sich ihre Rubrik für das nächste Mal. */
// REZ-START – generiert von tools/rubriken.py aus der Kochbuch-App (docs/rubriken.json, Stand 23.12.2026); nicht von Hand ändern
const REZ_TREE = [
  { id: 'lm/rezepte/grundlagen', name: "Grundlagen", icon: '📖'},
  { id: 'lm/rezepte/salat', name: "Salat", icon: '🥗', children: [
    { id: 'lm/rezepte/salat/kartoffelsalate', name: "Kartoffelsalate", icon: '🥗'},
    { id: 'lm/rezepte/salat/nudelsalate', name: "Nudelsalate", icon: '🍝'},
    { id: 'lm/rezepte/salat/blattsalate', name: "Blattsalate", icon: '🥬'},
  ] },
  { id: 'lm/rezepte/suppen', name: "Suppen", icon: '🍜', children: [
    { id: 'lm/rezepte/suppen/kartoffelsuppe', name: "Kartoffelsuppe", icon: '🍜'},
    { id: 'lm/rezepte/suppen/zwiebelsuppe', name: "Zwiebelsuppe", icon: '🍜'},
    { id: 'lm/rezepte/suppen/minestrone', name: "Minestrone", icon: '🍜'},
    { id: 'lm/rezepte/suppen/gulaschsuppen', name: "Gulaschsuppen", icon: '🍲'},
    { id: 'lm/rezepte/suppen/partysuppen', name: "Partysuppen", icon: '🎉'},
    { id: 'lm/rezepte/suppen/hack-lauch-suppe', name: "Hack-Lauch-Suppe", icon: '🍜'},
  ] },
  { id: 'lm/rezepte/eintoepfe', name: "Eintöpfe", icon: '🫕', children: [
    { id: 'lm/rezepte/eintoepfe/linseneintopf', name: "Linseneintopf", icon: '🫕'},
    { id: 'lm/rezepte/eintoepfe/bauerntopf', name: "Bauerntopf", icon: '🫕'},
    { id: 'lm/rezepte/eintoepfe/moehren-untereinander', name: "Möhren untereinander", icon: '🫕'},
  ] },
  { id: 'lm/rezepte/fleisch', name: "Fleisch", icon: '🥩', children: [
    { id: 'lm/rezepte/fleisch/rind', name: "Rind", icon: '🐄', children: [
      { id: 'lm/rezepte/fleisch/rind/braten', name: "Braten", icon: '🍖'},
      { id: 'lm/rezepte/fleisch/rind/sauerbraten', name: "Sauerbraten", icon: '🍖'},
      { id: 'lm/rezepte/fleisch/rind/gulasch', name: "Gulasch", icon: '🐄'},
      { id: 'lm/rezepte/fleisch/rind/rouladen', name: "Rouladen", icon: '🌯'},
      { id: 'lm/rezepte/fleisch/rind/roastbeef', name: "Roastbeef", icon: '🐄'},
      { id: 'lm/rezepte/fleisch/rind/boeuf-bourguignon', name: "Boeuf Bourguignon", icon: '🐄'},
    ] },
    { id: 'lm/rezepte/fleisch/kalb', name: "Kalb", icon: '🥩', children: [
      { id: 'lm/rezepte/fleisch/kalb/kalbsbraten', name: "Kalbsbraten", icon: '🍖'},
      { id: 'lm/rezepte/fleisch/kalb/ossobuco', name: "Ossobuco", icon: '🥩'},
      { id: 'lm/rezepte/fleisch/kalb/saltimbocca', name: "Saltimbocca", icon: '🥩'},
    ] },
    { id: 'lm/rezepte/fleisch/schwein', name: "Schwein", icon: '🐖', children: [
      { id: 'lm/rezepte/fleisch/schwein/schweinebraten', name: "Schweinebraten", icon: '🍖'},
      { id: 'lm/rezepte/fleisch/schwein/rollbraten', name: "Rollbraten", icon: '🍖'},
      { id: 'lm/rezepte/fleisch/schwein/filet', name: "Filet", icon: '🥓', children: [
        { id: 'lm/rezepte/fleisch/schwein/filet/filet-im-blaetterteig', name: "Filet im Blätterteig", icon: '🥓'},
      ] },
      { id: 'lm/rezepte/fleisch/schwein/schnitzel', name: "Schnitzel", icon: '🐖'},
      { id: 'lm/rezepte/fleisch/schwein/gyros', name: "Gyros", icon: '🥙'},
    ] },
    { id: 'lm/rezepte/fleisch/lamm', name: "Lamm", icon: '🥩', children: [
      { id: 'lm/rezepte/fleisch/lamm/lammkeule', name: "Lammkeule", icon: '🥩'},
    ] },
    { id: 'lm/rezepte/fleisch/pferd', name: "Pferd", icon: '🥩', children: [
      { id: 'lm/rezepte/fleisch/pferd/sauerbraten', name: "Sauerbraten", icon: '🍖'},
    ] },
    { id: 'lm/rezepte/fleisch/gefluegel', name: "Geflügel", icon: '🍗', children: [
      { id: 'lm/rezepte/fleisch/gefluegel/haehnchen', name: "Hähnchen", icon: '🐔', children: [
        { id: 'lm/rezepte/fleisch/gefluegel/haehnchen/keulen-und-schenkel', name: "Keulen und Schenkel", icon: '🍗'},
        { id: 'lm/rezepte/fleisch/gefluegel/haehnchen/coq-au-vin', name: "Coq au Vin", icon: '🐔'},
      ] },
      { id: 'lm/rezepte/fleisch/gefluegel/pute', name: "Pute", icon: '🦃'},
      { id: 'lm/rezepte/fleisch/gefluegel/gans-und-ente', name: "Gans und Ente", icon: '🦢', children: [
        { id: 'lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten', name: "Gänsebraten", icon: '🍖'},
        { id: 'lm/rezepte/fleisch/gefluegel/gans-und-ente/entenbraten', name: "Entenbraten", icon: '🍖'},
      ] },
    ] },
    { id: 'lm/rezepte/fleisch/hackfleisch', name: "Hackfleisch", icon: '🧆', children: [
      { id: 'lm/rezepte/fleisch/hackfleisch/hackbraten', name: "Hackbraten", icon: '🍞'},
      { id: 'lm/rezepte/fleisch/hackfleisch/kohlrouladen', name: "Kohlrouladen", icon: '🌯'},
      { id: 'lm/rezepte/fleisch/hackfleisch/frikadellen', name: "Frikadellen", icon: '🧆'},
      { id: 'lm/rezepte/fleisch/hackfleisch/koenigsberger-klopse', name: "Königsberger Klopse", icon: '🧆'},
    ] },
    { id: 'lm/rezepte/fleisch/wild', name: "Wild", icon: '🌲', children: [
      { id: 'lm/rezepte/fleisch/wild/reh', name: "Reh", icon: '🦌', children: [
        { id: 'lm/rezepte/fleisch/wild/reh/rehkeule', name: "Rehkeule", icon: '🍖'},
        { id: 'lm/rezepte/fleisch/wild/reh/rehruecken', name: "Rehrücken", icon: '🍖'},
      ] },
      { id: 'lm/rezepte/fleisch/wild/hirsch', name: "Hirsch", icon: '🦌'},
      { id: 'lm/rezepte/fleisch/wild/wildschwein', name: "Wildschwein", icon: '🐖'},
    ] },
  ] },
  { id: 'lm/rezepte/asiatisch', name: "Asiatisch", icon: '🥢', children: [
    { id: 'lm/rezepte/asiatisch/currys', name: "Currys", icon: '🍛', children: [
      { id: 'lm/rezepte/asiatisch/currys/thai-curry', name: "Thai-Curry", icon: '🍛'},
      { id: 'lm/rezepte/asiatisch/currys/vietnamesisches-curry', name: "Vietnamesisches Curry", icon: '🍛'},
    ] },
    { id: 'lm/rezepte/asiatisch/wok-und-pfanne', name: "Wok und Pfanne", icon: '🥘', children: [
      { id: 'lm/rezepte/asiatisch/wok-und-pfanne/vietnamesisches-gemuese', name: "Vietnamesisches Gemüse", icon: '🥦'},
    ] },
    { id: 'lm/rezepte/asiatisch/nudeln-und-reis', name: "Nudeln und Reis", icon: '🍜', children: [
      { id: 'lm/rezepte/asiatisch/nudeln-und-reis/gebratene-nudeln', name: "Gebratene Nudeln", icon: '🍖'},
      { id: 'lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-fleisch', name: "Mie-Nudeln mit Fleisch", icon: '🥩'},
      { id: 'lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-gemuese', name: "Mie-Nudeln mit Gemüse", icon: '🥦'},
    ] },
    { id: 'lm/rezepte/asiatisch/suppen', name: "Suppen", icon: '🍜', children: [
      { id: 'lm/rezepte/asiatisch/suppen/pho', name: "Pho", icon: '🍜'},
      { id: 'lm/rezepte/asiatisch/suppen/ramen', name: "Ramen", icon: '🍜'},
    ] },
    { id: 'lm/rezepte/asiatisch/teigtaschen-und-snacks', name: "Teigtaschen und Snacks", icon: '🥟', children: [
      { id: 'lm/rezepte/asiatisch/teigtaschen-und-snacks/sommerrollen', name: "Sommerrollen", icon: '🥟'},
    ] },
    { id: 'lm/rezepte/asiatisch/salate', name: "Salate", icon: '🥗', children: [
      { id: 'lm/rezepte/asiatisch/salate/vietnamesischer-salat', name: "Vietnamesischer Salat", icon: '🥗'},
    ] },
  ] },
  { id: 'lm/rezepte/pasta', name: "Pasta", icon: '🍝', children: [
    { id: 'lm/rezepte/pasta/spaghetti-carbonara', name: "Spaghetti Carbonara", icon: '🍝'},
    { id: 'lm/rezepte/pasta/kaesespaetzle', name: "Käsespätzle", icon: '🍝'},
    { id: 'lm/rezepte/pasta/gnocchi', name: "Gnocchi", icon: '🍝'},
    { id: 'lm/rezepte/pasta/arrabbiata', name: "Arrabbiata", icon: '🍝'},
  ] },
  { id: 'lm/rezepte/pizza', name: "Pizza", icon: '🍕', children: [
    { id: 'lm/rezepte/pizza/teige', name: "Teige", icon: '🫓'},
    { id: 'lm/rezepte/pizza/pizza-und-calzone', name: "Pizza und Calzone", icon: '🍕'},
    { id: 'lm/rezepte/pizza/pizzabroetchen', name: "Pizzabrötchen", icon: '🥯'},
    { id: 'lm/rezepte/pizza/flammkuchen', name: "Flammkuchen", icon: '🫓'},
  ] },
  { id: 'lm/rezepte/auflaeufe', name: "Aufläufe", icon: '🫕', children: [
    { id: 'lm/rezepte/auflaeufe/nudelauflaeufe', name: "Nudelaufläufe", icon: '🧀'},
    { id: 'lm/rezepte/auflaeufe/lasagne', name: "Lasagne", icon: '🫕'},
    { id: 'lm/rezepte/auflaeufe/cannelloni', name: "Cannelloni", icon: '🫕'},
    { id: 'lm/rezepte/auflaeufe/kartoffelgratin', name: "Kartoffelgratin", icon: '🫕'},
    { id: 'lm/rezepte/auflaeufe/gemuese', name: "Gemüse", icon: '🥦'},
  ] },
  { id: 'lm/rezepte/vegetarisch', name: "Vegetarisch", icon: '🥦', children: [
    { id: 'lm/rezepte/vegetarisch/reibekuchen', name: "Reibekuchen", icon: '🍰'},
    { id: 'lm/rezepte/vegetarisch/ratatouille', name: "Ratatouille", icon: '🥦'},
    { id: 'lm/rezepte/vegetarisch/risotto', name: "Risotto", icon: '🥦'},
  ] },
  { id: 'lm/rezepte/pfannengerichte', name: "Pfannengerichte", icon: '🍳', children: [
    { id: 'lm/rezepte/pfannengerichte/gemuesepfannen', name: "Gemüsepfannen", icon: '🥦'},
    { id: 'lm/rezepte/pfannengerichte/gemuesepfannen-mit-fleisch', name: "Gemüsepfannen mit Fleisch", icon: '🥩'},
    { id: 'lm/rezepte/pfannengerichte/pilzpfannen', name: "Pilzpfannen", icon: '🍳'},
    { id: 'lm/rezepte/pfannengerichte/pfannkuchen-und-crepes', name: "Pfannkuchen und Crêpes", icon: '🍰', children: [
      { id: 'lm/rezepte/pfannengerichte/pfannkuchen-und-crepes/crepes', name: "Crêpes", icon: '🍰'},
    ] },
  ] },
  { id: 'lm/rezepte/dips-dressings-und-sossen', name: "Dips, Dressings und Soßen", icon: '🥣', children: [
    { id: 'lm/rezepte/dips-dressings-und-sossen/bratensosse', name: "Bratensoße", icon: '🍖'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/rotweinsosse', name: "Rotweinsoße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/pfeffersosse', name: "Pfeffersoße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/pilz-und-jaegersosse', name: "Pilz- und Jägersoße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/rahmsosse', name: "Rahmsoße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/zwiebelsosse', name: "Zwiebelsoße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/bechamel-und-helle-sosse', name: "Béchamel und helle Soße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/kaesesosse', name: "Käsesoße", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/sauce-hollandaise', name: "Sauce Hollandaise", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/pesto', name: "Pesto", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/aioli', name: "Aioli", icon: '🥣'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/salatdressing', name: "Salatdressing", icon: '🥗'},
    { id: 'lm/rezepte/dips-dressings-und-sossen/sour-cream', name: "Sour Cream", icon: '🥣'},
  ] },
  { id: 'lm/rezepte/teig-und-backwaren', name: "Teig- und Backwaren", icon: '🍞', children: [
    { id: 'lm/rezepte/teig-und-backwaren/quiche', name: "Quiche", icon: '🍞'},
    { id: 'lm/rezepte/teig-und-backwaren/zwiebelkuchen', name: "Zwiebelkuchen", icon: '🍰'},
  ] },
  { id: 'lm/rezepte/kuchen-und-teilchen', name: "Kuchen und Teilchen", icon: '🍰', children: [
    { id: 'lm/rezepte/kuchen-und-teilchen/tarte-au-chocolat', name: "Tarte au Chocolat", icon: '🍰'},
    { id: 'lm/rezepte/kuchen-und-teilchen/nussecken', name: "Nussecken", icon: '🍰'},
  ] },
  { id: 'lm/rezepte/desserts', name: "Desserts", icon: '🍮', children: [
    { id: 'lm/rezepte/desserts/tiramisu', name: "Tiramisu", icon: '🍰'},
    { id: 'lm/rezepte/desserts/creme-brulee', name: "Crème brûlée", icon: '🍮'},
    { id: 'lm/rezepte/desserts/mousse-au-chocolat', name: "Mousse au Chocolat", icon: '🍮'},
    { id: 'lm/rezepte/desserts/panna-cotta', name: "Panna cotta", icon: '🍮'},
  ] },
  { id: 'lm/rezepte/drinks', name: "Drinks", icon: '🥤', children: [
    { id: 'lm/rezepte/drinks/alkoholfrei', name: "Alkoholfrei", icon: '🧃', children: [
      { id: 'lm/rezepte/drinks/alkoholfrei/bowlen', name: "Bowlen", icon: '🥂'},
      { id: 'lm/rezepte/drinks/alkoholfrei/limonaden', name: "Limonaden", icon: '🍋'},
      { id: 'lm/rezepte/drinks/alkoholfrei/eistee', name: "Eistee", icon: '🧊'},
      { id: 'lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes', name: "Smoothies und Shakes", icon: '🥤', children: [
        { id: 'lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/milchshakes', name: "Milchshakes", icon: '🥤'},
        { id: 'lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/eisshakes', name: "Eisshakes", icon: '🥤'},
        { id: 'lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/gruene-smoothies', name: "Grüne Smoothies", icon: '🥤'},
        { id: 'lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies', name: "Obst-Smoothies", icon: '🥤'},
      ] },
      { id: 'lm/rezepte/drinks/alkoholfrei/cocktail-florida', name: "Cocktail Florida", icon: '🧃'},
      { id: 'lm/rezepte/drinks/alkoholfrei/ipanema', name: "Ipanema", icon: '🧃'},
      { id: 'lm/rezepte/drinks/alkoholfrei/sex-on-the-beach-alkoholfrei', name: "Sex on the Beach alkoholfrei", icon: '🧃'},
      { id: 'lm/rezepte/drinks/alkoholfrei/sunrise', name: "Sunrise", icon: '🧃'},
      { id: 'lm/rezepte/drinks/alkoholfrei/virgin-caipirinha', name: "Virgin Caipirinha", icon: '🧃'},
      { id: 'lm/rezepte/drinks/alkoholfrei/virgin-colada', name: "Virgin Colada", icon: '🧃'},
      { id: 'lm/rezepte/drinks/alkoholfrei/virgin-mojito', name: "Virgin Mojito", icon: '🧃'},
    ] },
    { id: 'lm/rezepte/drinks/alkoholhaltig', name: "Alkoholhaltig", icon: '🍸', children: [
      { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks', name: "Cocktails und Longdrinks", icon: '🍹', children: [
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/bay-breeze', name: "Bay Breeze", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/bloody-mary', name: "Bloody Mary", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/caipirinha', name: "Caipirinha", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/dark-and-stormy', name: "Dark and Stormy", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/gin-fizz', name: "Gin Fizz", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/gin-tonic', name: "Gin Tonic", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/klassischer-mojito', name: "Klassischer Mojito", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/lagerita', name: "Lagerita", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/le-gurk', name: "Le Gurk", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/long-island-iced-tea', name: "Long Island Iced Tea", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/mai-tai', name: "Mai Tai", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/margarita', name: "Margarita", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/moscow-mule', name: "Moscow Mule", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/negroni', name: "Negroni", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/passion-fruit-mojito', name: "Passion Fruit Mojito", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/sex-on-the-beach', name: "Sex on the Beach", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/whiskey-sour', name: "Whiskey Sour", icon: '🍹'},
        { id: 'lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/whiskey-tonic', name: "Whiskey Tonic", icon: '🍹'},
      ] },
      { id: 'lm/rezepte/drinks/alkoholhaltig/bowlen', name: "Bowlen", icon: '🥂'},
      { id: 'lm/rezepte/drinks/alkoholhaltig/likoere', name: "Liköre", icon: '🥃'},
      { id: 'lm/rezepte/drinks/alkoholhaltig/punsch-und-gluehwein', name: "Punsch und Glühwein", icon: '🍷'},
    ] },
  ] },
  { id: 'lm/rezepte/gewuerze', name: "Gewürze", icon: '🧂', children: [
    { id: 'lm/rezepte/gewuerze/gewuerzmischungen', name: "Gewürzmischungen", icon: '🧂'},
  ] },
  { id: 'lm/rezepte/anhang', name: "Anhang", icon: '📎'},
];
const REZ_MAP = { "absolut gelingsichere sauce nach art einer bearnaise": "lm/rezepte/dips-dressings-und-sossen/sauce-hollandaise", "advents tiramisu": "lm/rezepte/desserts/tiramisu", "aioli": "lm/rezepte/dips-dressings-und-sossen/aioli", "alex veganes seitan gemüsecurry": "lm/rezepte/asiatisch/currys/vietnamesisches-curry", "alkoholfreier cocktail florida": "lm/rezepte/drinks/alkoholfrei/cocktail-florida", "alkoholfreier cocktail mit kräuterlimonade": "lm/rezepte/drinks/alkoholfrei/cocktail-florida", "alkoholfreies ginger beer": "lm/rezepte/drinks/alkoholfrei", "allgäuer kässpatzen": "lm/rezepte/pasta/kaesespaetzle", "alt wiener apfelstrudel": "lm/rezepte/desserts", "andys fast vegetarische minestrone": "lm/rezepte/suppen/minestrone", "angeliques schneller nudelauflauf": "lm/rezepte/auflaeufe/nudelauflaeufe", "annas rouladen mit seidenklössen": "lm/rezepte/fleisch/rind/rouladen", "apfel spekulatius dessert": "lm/rezepte/desserts", "banana split shake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/milchshakes", "bananen vanilleeis shake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/eisshakes", "basilikumpesto": "lm/rezepte/dips-dressings-und-sossen/pesto", "batanga": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "bauerntopf": "lm/rezepte/eintoepfe/bauerntopf", "bay breeze": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/bay-breeze", "bechamelsosse nach uromas art": "lm/rezepte/dips-dressings-und-sossen/bechamel-und-helle-sosse", "beeren smoothie": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies", "beeren tiramisu": "lm/rezepte/desserts/tiramisu", "berezinas boeuf bourguignon": "lm/rezepte/fleisch/rind/boeuf-bourguignon", "berliner kartoffelsuppe": "lm/rezepte/suppen/kartoffelsuppe", "beste sahnesosse der welt": "lm/rezepte/dips-dressings-und-sossen/rahmsosse", "bester vegetarischer nudelauflauf": "lm/rezepte/auflaeufe/nudelauflaeufe", "bier mojito": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/lagerita", "blaubeertarte": "lm/rezepte/kuchen-und-teilchen", "bloody mary": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/bloody-mary", "boeuf bourguignon": "lm/rezepte/fleisch/rind/boeuf-bourguignon", "bourbon strawberry iced tea": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "bratensosse": "lm/rezepte/dips-dressings-und-sossen/bratensosse", "bratnudeln mit rindfleisch": "lm/rezepte/asiatisch/nudeln-und-reis/gebratene-nudeln", "brauhaus gulasch": "lm/rezepte/fleisch/schwein", "bulgur gemüse pfanne": "lm/rezepte/pfannengerichte/gemuesepfannen", "bun bo nam bo": "lm/rezepte/asiatisch/salate/vietnamesischer-salat", "bärlauchpesto mit gerösteten walnüssen": "lm/rezepte/dips-dressings-und-sossen/pesto", "caipirinha": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/caipirinha", "caipirinha alkoholfrei": "lm/rezepte/drinks/alkoholfrei/virgin-caipirinha", "caipirinha bowle": "lm/rezepte/drinks/alkoholhaltig/bowlen", "caipirinha bowle free": "lm/rezepte/drinks/alkoholfrei/bowlen", "cannelloni mit cremiger gemüse käse füllung": "lm/rezepte/auflaeufe/cannelloni", "cannelloni mit ricotta und spinat": "lm/rezepte/auflaeufe/cannelloni", "cannelloni mit spinat und frischkäse": "lm/rezepte/auflaeufe/cannelloni", "carbonara wie bei der mamma in rom": "lm/rezepte/pasta/spaghetti-carbonara", "champignon pfeffersauce": "lm/rezepte/dips-dressings-und-sossen/pfeffersosse", "champignon rahmsauce": "lm/rezepte/dips-dressings-und-sossen/rahmsosse", "coq au vin": "lm/rezepte/fleisch/gefluegel/haehnchen/coq-au-vin", "cranberry negroni alkoholfrei": "lm/rezepte/drinks/alkoholfrei", "creme brulee": "lm/rezepte/desserts/creme-brulee", "cremiger nudelauflauf mit tomaten und mozzarella": "lm/rezepte/auflaeufe/nudelauflaeufe", "crepes": "lm/rezepte/pfannengerichte/pfannkuchen-und-crepes/crepes", "cuba libre": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "dark and stormy": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/dark-and-stormy", "das beste kartoffelgratin": "lm/rezepte/auflaeufe/kartoffelgratin", "deftige gulaschsuppe": "lm/rezepte/suppen/gulaschsuppen", "der allerbeste salzbraten": "lm/rezepte/fleisch/schwein/schweinebraten", "der beste pizzateig": "lm/rezepte/pizza/teige", "der perfekte milchreis grundrezept": "lm/rezepte/desserts", "der perfekte pfannkuchen gelingt einfach immer": "lm/rezepte/pfannengerichte/pfannkuchen-und-crepes", "die besten pizzabrötchen aller zeiten": "lm/rezepte/pizza/pizzabroetchen", "die echte sauce bolognese": "lm/rezepte/pasta", "die perfekten hamburgerbrötchen": "lm/rezepte/teig-und-backwaren", "die wohl schnellste aioli der welt": "lm/rezepte/dips-dressings-und-sossen/aioli", "dornfelder rouladen im römertopf": "lm/rezepte/fleisch/rind/rouladen", "driver sunrise": "lm/rezepte/drinks/alkoholfrei/sunrise", "dunkle grundsauce bratenjus": "lm/rezepte/dips-dressings-und-sossen/bratensosse", "echt rheinischer sauerbraten": "lm/rezepte/fleisch/pferd/sauerbraten", "einfache kartoffelsuppe": "lm/rezepte/suppen/kartoffelsuppe", "einfacher flammkuchen": "lm/rezepte/pizza/flammkuchen", "einfacher spinat smoothie": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/gruene-smoothies", "einfacher zwiebelkuchen": "lm/rezepte/teig-und-backwaren/zwiebelkuchen", "einfaches ramen mit pak choi pilzen ei und hähnchenfleisch": "lm/rezepte/asiatisch/suppen/ramen", "eingepackte griechische lammkeule": "lm/rezepte/fleisch/lamm/lammkeule", "eis schoko milchshake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/eisshakes", "elsässer flammkuchen": "lm/rezepte/pizza/flammkuchen", "ente a la fräulein jensen": "lm/rezepte/fleisch/gefluegel/gans-und-ente/entenbraten", "ente nach der niedrigtemperatur methode": "lm/rezepte/fleisch/gefluegel/gans-und-ente/entenbraten", "entenbraten mit gelinggarantie": "lm/rezepte/fleisch/gefluegel/gans-und-ente/entenbraten", "erbseneintopf nach bundeswehrrezept": "lm/rezepte/eintoepfe", "erdbeer bananen smoothie mit haferflocken und joghurt": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies", "erdbeer margarita": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/margarita", "erdbeer mojito": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/passion-fruit-mojito", "erdbeer smoothie": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies", "erdbeer tiramisu": "lm/rezepte/desserts/tiramisu", "erdbeerlimes": "lm/rezepte/drinks/alkoholhaltig/likoere", "erfrischender himbeer milchshake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/milchshakes", "feine linsensuppe": "lm/rezepte/eintoepfe/linseneintopf", "festliche martins oder weihnachtsgans": "lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten", "filet wellington": "lm/rezepte/fleisch/rind", "filettopf": "lm/rezepte/fleisch/schwein/filet", "flammkuchen elsässer art süss oder herzhaft": "lm/rezepte/pizza/flammkuchen", "flammkuchen mit ziegenkäse rosmarin und honig": "lm/rezepte/pizza/flammkuchen", "flammkuchenrolle": "lm/rezepte/pizza/flammkuchen", "französische brioche beste der welt": "lm/rezepte/teig-und-backwaren", "fruchtmilchshake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/milchshakes", "fränkischer landfrauen sauerbraten": "lm/rezepte/fleisch/rind/sauerbraten", "ganz schnelle pilzrahmsosse wenn man keinen fond oder ansatz hat": "lm/rezepte/dips-dressings-und-sossen/pilz-und-jaegersosse", "gebratene chinesische nudeln": "lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-gemuese", "gebratene mie nudeln mit hähnchen": "lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-fleisch", "gebratene nudeln": "lm/rezepte/asiatisch/nudeln-und-reis/gebratene-nudeln", "gebratene nudeln asia art": "lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-gemuese", "gebratenes gemüse auf vietnamesische art": "lm/rezepte/asiatisch/wok-und-pfanne/vietnamesisches-gemuese", "gebratenes hühnchen mit mie nudeln": "lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-fleisch", "gefüllte bärlauch hähnchen rouladen": "lm/rezepte/fleisch/gefluegel/haehnchen", "gefüllte gans niedrigtemperatur": "lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten", "gefüllte paprika nach uroma susanne": "lm/rezepte/fleisch/hackfleisch", "gefüllter putenbraten italienischer art": "lm/rezepte/fleisch/gefluegel/pute", "gefüllter putenbraten mit kräuter kruste": "lm/rezepte/fleisch/gefluegel/pute", "gemüse nach gonbao art": "lm/rezepte/asiatisch/wok-und-pfanne", "gemüsepfanne vietnamesischer art mit tofu und curry kokos sauce": "lm/rezepte/asiatisch/currys/vietnamesisches-curry", "geschmorter rinderbraten in süss saurer himbeersosse": "lm/rezepte/fleisch/rind/braten", "gin fizz": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/gin-fizz", "gin tonic": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/gin-tonic", "gin tonic gurke a la julienne": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/le-gurk", "gin tonic meets grenadine": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/gin-tonic", "gnocchi mit grünem spargel": "lm/rezepte/pasta/gnocchi", "gnocchi mit käse knoblauch schinkensauce": "lm/rezepte/pasta/gnocchi", "griechischer zucchini auflauf mit feta": "lm/rezepte/auflaeufe/gemuese", "griechisches tzatziki": "lm/rezepte/dips-dressings-und-sossen", "griessbrei von grossmutter": "lm/rezepte/desserts", "grillspiesse saltimbocca": "lm/rezepte/fleisch/kalb/saltimbocca", "grossmutters reibekuchen": "lm/rezepte/vegetarisch/reibekuchen", "grüner frühstücks smoothie": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/gruene-smoothies", "grüner kiwi bananen smoothie mit radieschengrün": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/gruene-smoothies", "grüner smoothie": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/gruene-smoothies", "grünes spargelrisotto": "lm/rezepte/vegetarisch/risotto", "grünkohl wie ihn mutter kochte": "lm/rezepte/eintoepfe", "gulasch nach oma magda": "lm/rezepte/fleisch/rind/gulasch", "gulaschsuppe": "lm/rezepte/suppen/gulaschsuppen", "gulaschsuppe a la tick": "lm/rezepte/suppen/gulaschsuppen", "gulaschsuppe budapester art": "lm/rezepte/suppen/gulaschsuppen", "gyros gewürz fertigmischungen": "lm/rezepte/gewuerze/gewuerzmischungen", "gyros gewürz selber machen": "lm/rezepte/gewuerze/gewuerzmischungen", "gyros selber machen": "lm/rezepte/fleisch/schwein/gyros", "gänsebraten a la frl jensen": "lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten", "gänsebraten mit niedrigtemperatur": "lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten", "gänsebrust nach carstens art": "lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten", "gänsekeulen aus dem bratschlauch": "lm/rezepte/fleisch/gefluegel/gans-und-ente/gaensebraten", "hack käse porree suppe": "lm/rezepte/suppen/hack-lauch-suppe", "hackbraten auf italienische art": "lm/rezepte/fleisch/hackfleisch/hackbraten", "hackbraten mit kartoffeln in sahne": "lm/rezepte/fleisch/hackfleisch/hackbraten", "hackbraten roulade mit spinat": "lm/rezepte/fleisch/hackfleisch/hackbraten", "hackbraten supersaftig": "lm/rezepte/fleisch/hackfleisch/hackbraten", "helle sauce": "lm/rezepte/dips-dressings-und-sossen/bechamel-und-helle-sosse", "heller geflügelfond": "lm/rezepte/grundlagen", "herzhafte dunkle sauce zu nt gegartem fleisch": "lm/rezepte/dips-dressings-und-sossen/bratensosse", "herzhafter linseneintopf mit gemüse und würstchen": "lm/rezepte/eintoepfe/linseneintopf", "himbeer mojito": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/passion-fruit-mojito", "hirsch schmorbraten": "lm/rezepte/fleisch/wild/hirsch", "holländische kartoffelpuffer": "lm/rezepte/vegetarisch/reibekuchen", "hähnchen ananas curry mit reis": "lm/rezepte/asiatisch/currys", "hähnchen curry lauch suppe": "lm/rezepte/suppen", "hähnchen gemüse pfanne": "lm/rezepte/pfannengerichte/gemuesepfannen-mit-fleisch", "hähnchen saltimbocca": "lm/rezepte/fleisch/kalb/saltimbocca", "hähnchen süsssauer wie im chinarestaurant": "lm/rezepte/asiatisch/wok-und-pfanne", "hähnchenkeulen mit rosmarinkartoffeln": "lm/rezepte/fleisch/gefluegel/haehnchen/keulen-und-schenkel", "hähnchenkeulen vom blech": "lm/rezepte/fleisch/gefluegel/haehnchen/keulen-und-schenkel", "hähnchenschenkel vom blech": "lm/rezepte/fleisch/gefluegel/haehnchen/keulen-und-schenkel", "hühnerfrikassee": "lm/rezepte/fleisch/gefluegel/haehnchen", "involtini a la saltimbocca mit sahnesosse": "lm/rezepte/fleisch/kalb/saltimbocca", "ipanema": "lm/rezepte/drinks/alkoholfrei/ipanema", "ipanema bowle": "lm/rezepte/drinks/alkoholfrei/bowlen", "italienische minestrone": "lm/rezepte/suppen/minestrone", "italienischer nudelsalat mit getrockneten tomaten und schafskäse": "lm/rezepte/salat/nudelsalate", "italienischer pizzateig": "lm/rezepte/pizza/teige", "japanischer gegrillter lachs mit teriyakisauce": "lm/rezepte/asiatisch/wok-und-pfanne", "joghurt bananen milchshake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/milchshakes", "johannisbeer vanille shake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/milchshakes", "julia childs boeuf a la bourguignonne": "lm/rezepte/fleisch/rind/boeuf-bourguignon", "julies feine gemüselasagne": "lm/rezepte/auflaeufe/lasagne", "jägersauce": "lm/rezepte/dips-dressings-und-sossen/pilz-und-jaegersosse", "jägerschnitzel auflauf": "lm/rezepte/auflaeufe", "kalbsbraten": "lm/rezepte/fleisch/kalb/kalbsbraten", "kalbsbraten in milch": "lm/rezepte/fleisch/kalb/kalbsbraten", "kalbsrahmbraten": "lm/rezepte/fleisch/kalb/kalbsbraten", "kalbsschnitzel saltimbocca": "lm/rezepte/fleisch/kalb/saltimbocca", "kartoffel brokkoli pilzpfanne": "lm/rezepte/pfannengerichte/pilzpfannen", "kartoffelgratin": "lm/rezepte/auflaeufe/kartoffelgratin", "kartoffelgratin dauphinois": "lm/rezepte/auflaeufe/kartoffelgratin", "kartoffelgratin mit käse": "lm/rezepte/auflaeufe/kartoffelgratin", "kartoffelsalat": "lm/rezepte/salat/kartoffelsalate", "kartoffelsalat wie vom sternekoch": "lm/rezepte/salat/kartoffelsalate", "kartoffelsuppe": "lm/rezepte/suppen/kartoffelsuppe", "kartoffelsuppe mit erbsen und mettwürstchen": "lm/rezepte/suppen/kartoffelsuppe", "kichererbsen auberginen pfanne": "lm/rezepte/pfannengerichte/gemuesepfannen", "klassischer schweinebraten aus dem kochtopf": "lm/rezepte/fleisch/schwein/schweinebraten", "klassisches jägerschnitzel": "lm/rezepte/fleisch/schwein/schnitzel", "knoblauch käse sauce": "lm/rezepte/dips-dressings-und-sossen/kaesesosse", "knusprige hähnchenkeulen aus dem ofen": "lm/rezepte/fleisch/gefluegel/haehnchen/keulen-und-schenkel", "knuspriger coq au vin aus dem backofen": "lm/rezepte/fleisch/gefluegel/haehnchen/coq-au-vin", "koelkasts spaghetti carbonara": "lm/rezepte/pasta/spaghetti-carbonara", "krustenbraten": "lm/rezepte/fleisch/schwein/schweinebraten", "käse lauch suppe mit hackfleisch": "lm/rezepte/suppen/hack-lauch-suppe", "käsekuchen aus bayern": "lm/rezepte/kuchen-und-teilchen", "käsekuchen mit kirschen und streuseln": "lm/rezepte/kuchen-und-teilchen", "käsesosse": "lm/rezepte/dips-dressings-und-sossen/kaesesosse", "käsespätzle": "lm/rezepte/pasta/kaesespaetzle", "königsberger klopse": "lm/rezepte/fleisch/hackfleisch/koenigsberger-klopse", "kürbis kartoffeln und hähnchenschenkel aus dem backofen": "lm/rezepte/fleisch/gefluegel/haehnchen/keulen-und-schenkel", "lagerita cocktail": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/lagerita", "lammkeule auf dinslakener art": "lm/rezepte/fleisch/lamm/lammkeule", "lammkeule mit niedrigtemperatur": "lm/rezepte/fleisch/lamm/lammkeule", "lasagne": "lm/rezepte/auflaeufe/lasagne", "lasagne bolognese": "lm/rezepte/auflaeufe/lasagne", "le gurk cocktail": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/le-gurk", "leckeres salatdressing für alle blattsalate": "lm/rezepte/dips-dressings-und-sossen/salatdressing", "linseneintopf": "lm/rezepte/eintoepfe/linseneintopf", "long island ice tea": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/long-island-iced-tea", "long island ice tea auf der basis der originalversion": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/long-island-iced-tea", "long island iced tea": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/long-island-iced-tea", "mai tai": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/mai-tai", "mai tai soretha": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/mai-tai", "mamas vegane linsensuppe": "lm/rezepte/eintoepfe/linseneintopf", "mango bananen smoothie": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies", "mango margarita on the rocks": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/margarita", "mango mojito alkoholfrei": "lm/rezepte/drinks/alkoholfrei/virgin-mojito", "mangolassi": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies", "maracuja mojito": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/passion-fruit-mojito", "marinierter putenbraten": "lm/rezepte/fleisch/gefluegel/pute", "marmorkuchen nach frieda klassische art": "lm/rezepte/kuchen-und-teilchen", "mediterrane gemüsepfanne mit hähnchenbrustfilet": "lm/rezepte/pfannengerichte/gemuesepfannen-mit-fleisch", "mediterrane zucchini pfanne": "lm/rezepte/pfannengerichte/gemuesepfannen", "mediterraner hackbraten mit oregano kartoffeln": "lm/rezepte/fleisch/hackfleisch/hackbraten", "mediterraner nudelsalat mit rucola": "lm/rezepte/salat/nudelsalate", "mein schweinebraten": "lm/rezepte/fleisch/schwein/schweinebraten", "meine königsberger klopse": "lm/rezepte/fleisch/hackfleisch/koenigsberger-klopse", "mojito": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/klassischer-mojito", "moscow mule": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/moscow-mule", "mosquito": "lm/rezepte/drinks/alkoholfrei/virgin-mojito", "mousse au chocolat": "lm/rezepte/desserts/mousse-au-chocolat", "murmels nudelsalat": "lm/rezepte/salat/nudelsalate", "möhren und kartoffeln untereinander rheinische art": "lm/rezepte/eintoepfe/moehren-untereinander", "möhren untereinander": "lm/rezepte/eintoepfe/moehren-untereinander", "neapolitanischer pizzateig": "lm/rezepte/pizza/teige", "negroni": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/negroni", "nudelauflauf bolognese": "lm/rezepte/auflaeufe/nudelauflaeufe", "nudelauflauf hawaii": "lm/rezepte/auflaeufe/nudelauflaeufe", "nudelauflauf mit spinat und lachs": "lm/rezepte/auflaeufe/nudelauflaeufe", "nudelsalat auf italienisch": "lm/rezepte/salat/nudelsalate", "nussecken": "lm/rezepte/kuchen-und-teilchen/nussecken", "nutella kirsch käsekuchen": "lm/rezepte/kuchen-und-teilchen", "ofen frikadellen": "lm/rezepte/fleisch/hackfleisch/frikadellen", "oma annas senfeier": "lm/rezepte/vegetarisch", "oma mariannes kohlrouladen": "lm/rezepte/fleisch/hackfleisch/kohlrouladen", "omas beste frikadellen": "lm/rezepte/fleisch/hackfleisch/frikadellen", "omas bester kartoffelsalat mit mayonnaise": "lm/rezepte/salat/kartoffelsalate", "omas echter berliner kartoffelsalat": "lm/rezepte/salat/kartoffelsalate", "omas kohlrouladen": "lm/rezepte/fleisch/hackfleisch/kohlrouladen", "omas rahmwirsing": "lm/rezepte/vegetarisch", "omas rheinischer sauerbraten": "lm/rezepte/fleisch/rind/sauerbraten", "orange splash alkoholfrei": "lm/rezepte/drinks/alkoholfrei", "oreo milchshake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/eisshakes", "orientalische hackfleisch gemüse pfanne mit joghurt minzsauce": "lm/rezepte/pfannengerichte/gemuesepfannen-mit-fleisch", "ossobuco alla milanese": "lm/rezepte/fleisch/kalb/ossobuco", "ossobuco tessiner art": "lm/rezepte/fleisch/kalb/ossobuco", "oster lammkeule": "lm/rezepte/fleisch/lamm/lammkeule", "pak choi vietnamesisch süss scharf": "lm/rezepte/asiatisch/wok-und-pfanne/vietnamesisches-gemuese", "paloma cocktail": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "panierte schnitzel aus dem backofen": "lm/rezepte/fleisch/schwein/schnitzel", "panna cotta": "lm/rezepte/desserts/panna-cotta", "panna cotta light": "lm/rezepte/desserts/panna-cotta", "paprika reis pfanne mit joghurtsauce": "lm/rezepte/pfannengerichte/gemuesepfannen", "parmigiana di melanzane": "lm/rezepte/auflaeufe/gemuese", "partysuppe a la karin": "lm/rezepte/suppen/partysuppen", "partysuppe a la maike": "lm/rezepte/suppen/partysuppen", "passion fruit mojito": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/passion-fruit-mojito", "pate brisee": "lm/rezepte/teig-und-backwaren", "penne al arrabbiata vegetarisch": "lm/rezepte/pasta/arrabbiata", "pesto rosso": "lm/rezepte/dips-dressings-und-sossen/pesto", "pfannengyros": "lm/rezepte/fleisch/schwein/gyros", "pfannkuchen crepe und pancake": "lm/rezepte/pfannengerichte/pfannkuchen-und-crepes/crepes", "pfeffersosse aus buntem pfeffer": "lm/rezepte/dips-dressings-und-sossen/pfeffersosse", "pho bo vietnamesische rindfleischsuppe": "lm/rezepte/asiatisch/suppen/pho", "pho ga": "lm/rezepte/asiatisch/suppen/pho", "pho vegetarisch": "lm/rezepte/asiatisch/suppen/pho", "pikante thai suppe mit kokos und hühnchen": "lm/rezepte/asiatisch/suppen", "pilzpfanne": "lm/rezepte/pfannengerichte/pilzpfannen", "pimm s": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "pina colada": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "pina colada bowle": "lm/rezepte/drinks/alkoholhaltig/bowlen", "pizza partysuppe": "lm/rezepte/suppen/partysuppen", "pizzabrötchen aufstrich": "lm/rezepte/pizza/pizzabroetchen", "polnische pilz sauce sos grzybowy": "lm/rezepte/dips-dressings-und-sossen/pilz-und-jaegersosse", "pulled pork vom grill": "lm/rezepte/fleisch/schwein", "putenbraten easy going": "lm/rezepte/fleisch/gefluegel/pute", "putenrollbraten": "lm/rezepte/fleisch/gefluegel/pute", "quiche lorraine": "lm/rezepte/teig-und-backwaren/quiche", "quiche mit lauch und schinken": "lm/rezepte/teig-und-backwaren/quiche", "quiche mit spinat feta tomaten und pinienkernen": "lm/rezepte/teig-und-backwaren/quiche", "raffinierte rotweinsauce": "lm/rezepte/dips-dressings-und-sossen/rotweinsosse", "ramen japanische nudelsuppe mit hühnerbrühe und schweinefilet": "lm/rezepte/asiatisch/suppen/ramen", "ratatouille": "lm/rezepte/vegetarisch/ratatouille", "rehkeule aus dem gänsebräter nach veras art": "lm/rezepte/fleisch/wild/reh/rehkeule", "rehkeule in backpflaumensosse": "lm/rezepte/fleisch/wild/reh/rehkeule", "rehkeule mit rotweinsauce": "lm/rezepte/fleisch/wild/reh/rehkeule", "rehrücken ausgelöst": "lm/rezepte/fleisch/wild/reh", "reibekuchen kartoffelpuffer": "lm/rezepte/vegetarisch/reibekuchen", "rheinischer sauerbraten": "lm/rezepte/fleisch/pferd/sauerbraten", "richtig rheinischer sauerbraten": "lm/rezepte/fleisch/rind/sauerbraten", "rinderbraten ganz einfach": "lm/rezepte/fleisch/rind/braten", "rinderbraten in rotwein": "lm/rezepte/fleisch/rind/braten", "rinderbraten mit balsamico rotwein sauce": "lm/rezepte/fleisch/rind/braten", "rinderbraten mit rotweinsauce": "lm/rezepte/fleisch/rind/braten", "rindergulasch": "lm/rezepte/fleisch/rind/gulasch", "rinderrouladen klassisch": "lm/rezepte/fleisch/rind/rouladen", "rindfleisch nuoc mam": "lm/rezepte/asiatisch/wok-und-pfanne", "risotto alla milanese": "lm/rezepte/vegetarisch/risotto", "risotto mit grünem spargel und parmesan": "lm/rezepte/vegetarisch/risotto", "roastbeef": "lm/rezepte/fleisch/rind/roastbeef", "roastbeef bei 80 c": "lm/rezepte/fleisch/rind/roastbeef", "roastbeef bei 80 grad": "lm/rezepte/fleisch/rind/roastbeef", "roros gyros im fladenbrot mit tzatzki zwiebeln und krautsalat": "lm/rezepte/fleisch/schwein/gyros", "rosenkohl gnocchi pfanne": "lm/rezepte/pasta/gnocchi", "rotweinsosse": "lm/rezepte/dips-dressings-und-sossen/rotweinsosse", "rouladen": "lm/rezepte/fleisch/rind/rouladen", "rouladen in rotweinsauce": "lm/rezepte/fleisch/rind/rouladen", "safer sex on the beach": "lm/rezepte/drinks/alkoholfrei/sex-on-the-beach-alkoholfrei", "sahnesauce": "lm/rezepte/dips-dressings-und-sossen/rahmsosse", "salatdressing": "lm/rezepte/dips-dressings-und-sossen/salatdressing", "saltimbocca alla romana": "lm/rezepte/fleisch/kalb/saltimbocca", "sauce hollandaise": "lm/rezepte/dips-dressings-und-sossen/sauce-hollandaise", "sauerbraten a la surina": "lm/rezepte/fleisch/rind/sauerbraten", "sauerbraten mit rotkohl und kartoffelklössen": "lm/rezepte/fleisch/rind/sauerbraten", "schafskäse zucchini quiche": "lm/rezepte/teig-und-backwaren/quiche", "schalotten rotwein sauce": "lm/rezepte/dips-dressings-und-sossen/rotweinsosse", "schinken hack rouladen": "lm/rezepte/fleisch/hackfleisch", "schnelle calzone": "lm/rezepte/pizza/pizza-und-calzone", "schnelle käsespätzle": "lm/rezepte/pasta/kaesespaetzle", "schnelle maultaschen pilz pfanne": "lm/rezepte/pfannengerichte/pilzpfannen", "schnelle minestrone": "lm/rezepte/suppen/minestrone", "schnelle pilzsauce": "lm/rezepte/dips-dressings-und-sossen/pilz-und-jaegersosse", "schneller flammkuchen": "lm/rezepte/pizza/flammkuchen", "schnelles thai curry mit huhn paprika und feiner erdnussnote": "lm/rezepte/asiatisch/currys/thai-curry", "schnitzel nach wiener art": "lm/rezepte/fleisch/schwein/schnitzel", "schoko rindergulasch hagener art": "lm/rezepte/fleisch/rind/gulasch", "schrats bärlauchpesto": "lm/rezepte/dips-dressings-und-sossen/pesto", "schupfnudel hähnchen gemüsepfanne": "lm/rezepte/pfannengerichte/gemuesepfannen-mit-fleisch", "schwarzwälder kirschtorte": "lm/rezepte/kuchen-und-teilchen", "schweinefilet im blätterteig": "lm/rezepte/fleisch/schwein/filet/filet-im-blaetterteig", "schweinefilet im speckmantel": "lm/rezepte/fleisch/schwein/filet", "schweinefleisch süsssauer": "lm/rezepte/asiatisch/wok-und-pfanne", "schweinemedaillons im speckmantel": "lm/rezepte/fleisch/schwein/filet", "schweinerollbraten": "lm/rezepte/fleisch/schwein/rollbraten", "schwäbische linsen mit spätzle und saitenwürstchen": "lm/rezepte/eintoepfe", "schwäbischer zwiebelkuchen": "lm/rezepte/teig-und-backwaren/zwiebelkuchen", "schwäbischer zwiebelrostbraten": "lm/rezepte/fleisch/rind/roastbeef", "scotch coconut highball": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "selbst gemachte rahmsosse": "lm/rezepte/dips-dressings-und-sossen/rahmsosse", "sex on the beach": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/sex-on-the-beach", "sex on the beach shooter": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/sex-on-the-beach", "sex on the road": "lm/rezepte/drinks/alkoholfrei/sex-on-the-beach-alkoholfrei", "sivis semmelknödel": "lm/rezepte/teig-und-backwaren", "solero cocktail": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "soljanka nach mama art": "lm/rezepte/suppen", "sommer eis erdbeer shake": "lm/rezepte/drinks/alkoholfrei/smoothies-und-shakes/eisshakes", "sonnenaufgang": "lm/rezepte/drinks/alkoholfrei/sunrise", "sour cream": "lm/rezepte/dips-dressings-und-sossen/sour-cream", "sour cream nach steakhaus art": "lm/rezepte/dips-dressings-und-sossen/sour-cream", "southern comfort sour": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/whiskey-sour", "spaghetti aglio olio e peperoncino": "lm/rezepte/pasta", "spaghetti alla carbonara": "lm/rezepte/pasta/spaghetti-carbonara", "spaghetti carbonara": "lm/rezepte/pasta/spaghetti-carbonara", "spanferkelrollbraten nach hobbitart": "lm/rezepte/fleisch/schwein/rollbraten", "spekulatius": "lm/rezepte/kuchen-und-teilchen", "spinatlasagne": "lm/rezepte/auflaeufe/lasagne", "spitzkohl curry": "lm/rezepte/asiatisch/currys", "spätzle": "lm/rezepte/pasta", "st kitts alkoholfreier cocktail": "lm/rezepte/drinks/alkoholfrei/cocktail-florida", "stone cold larceny": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "strassburger auflauf": "lm/rezepte/auflaeufe/nudelauflaeufe", "strawberry margarita": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/margarita", "studenten arrabiata": "lm/rezepte/pasta/arrabbiata", "studenten gyros": "lm/rezepte/fleisch/schwein/gyros", "suffering bastard": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "superschnelle pizzabrötchen": "lm/rezepte/pizza/pizzabroetchen", "szegediner gulasch": "lm/rezepte/fleisch/schwein", "tafelspitz mit meerrettichsosse": "lm/rezepte/fleisch/rind", "tarte a la ratatouille": "lm/rezepte/teig-und-backwaren", "tarte au chocolat": "lm/rezepte/kuchen-und-teilchen/tarte-au-chocolat", "tequila sunrise": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "tequila sunrise bowle": "lm/rezepte/drinks/alkoholhaltig/bowlen", "thai curry": "lm/rezepte/asiatisch/currys/thai-curry", "thai curry erdnuss kokos hühnchen": "lm/rezepte/asiatisch/currys/thai-curry", "thai red curry für mehrere variationen": "lm/rezepte/asiatisch/currys/thai-curry", "tiramisu": "lm/rezepte/desserts/tiramisu", "tiramisu mit spekulatius und himbeeren": "lm/rezepte/desserts/tiramisu", "tomaten zucchini pfanne mit feta": "lm/rezepte/pfannengerichte/gemuesepfannen", "udon nudeln mit rindfleisch pak choi und röstzwiebeln": "lm/rezepte/asiatisch/nudeln-und-reis", "ungarisches gulasch pörkölt": "lm/rezepte/fleisch/schwein", "uromas hefezopf": "lm/rezepte/teig-und-backwaren", "veganes soja chicken korma": "lm/rezepte/asiatisch/currys", "vegetarisch gefüllte cannelloni": "lm/rezepte/auflaeufe/cannelloni", "vegetarische frikadellen bouletten": "lm/rezepte/vegetarisch", "vegetarische paprika zwiebel quiche": "lm/rezepte/teig-und-backwaren/quiche", "vegetarische spinat gemüse lasagne mit tomatensosse": "lm/rezepte/auflaeufe/lasagne", "vietnamesische nudel bowl mit gebratenem tofu": "lm/rezepte/asiatisch/salate/vietnamesischer-salat", "vietnamesische sommerrollen": "lm/rezepte/asiatisch/teigtaschen-und-snacks/sommerrollen", "vietnamesische sommerrollen im thai style glücksrollen": "lm/rezepte/asiatisch/teigtaschen-und-snacks/sommerrollen", "vietnamesischer glasnudelsalat": "lm/rezepte/asiatisch/salate/vietnamesischer-salat", "vietnamesischer mangosalat": "lm/rezepte/asiatisch/salate/vietnamesischer-salat", "virgin colada": "lm/rezepte/drinks/alkoholfrei/virgin-colada", "virgin colada mit sahne": "lm/rezepte/drinks/alkoholfrei/virgin-colada", "virgin mojito": "lm/rezepte/drinks/alkoholfrei/virgin-mojito", "weisse espresso panna cotta mit himbeeren": "lm/rezepte/desserts/panna-cotta", "westfälischer kartoffelsalat": "lm/rezepte/salat/kartoffelsalate", "whisky cola longdrink": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/whiskey-tonic", "whisky sour": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/whiskey-sour", "whisky tonic": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/whiskey-tonic", "wiener rindsgulasch": "lm/rezepte/fleisch/rind/gulasch", "wiener schnitzel mit petersilienkartoffeln": "lm/rezepte/fleisch/kalb", "wildschweingulasch": "lm/rezepte/fleisch/wild/wildschwein", "wirsingrouladen": "lm/rezepte/fleisch/hackfleisch/kohlrouladen", "wodka cranberry": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks/bay-breeze", "wodka lemon": "lm/rezepte/drinks/alkoholhaltig/cocktails-und-longdrinks", "wokpfanne mit pak choi möhren und mie nudeln": "lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-gemuese", "würziger pak choi mit paprika und mie nudeln": "lm/rezepte/asiatisch/nudeln-und-reis/mie-nudeln-mit-gemuese", "zitrus panna cotta": "lm/rezepte/desserts/panna-cotta", "zucchini carbonara": "lm/rezepte/pasta", "zucchini lasagne": "lm/rezepte/auflaeufe/lasagne", "zwiebelkuchen aus der normandie": "lm/rezepte/teig-und-backwaren/zwiebelkuchen", "zwiebelkuchen in der muffinform": "lm/rezepte/teig-und-backwaren/zwiebelkuchen", "zwiebelsauce": "lm/rezepte/dips-dressings-und-sossen/zwiebelsosse", "zwiebelsuppe": "lm/rezepte/suppen/zwiebelsuppe", "zwiebelsuppe französische art": "lm/rezepte/suppen/zwiebelsuppe", "zwiebelsuppe nach art der legendären pariser marktfrauen": "lm/rezepte/suppen/zwiebelsuppe" };
// REZ-END
const CATS = [
  { id: 'lm', name: 'Lebensmittel', icon: '🍽️', children: [
    { id: 'lm/rezepte', name: 'Rezepte', icon: '🍳', children: REZ_TREE }, // Kapitel wie in der Kochbuch-App
    { id: 'lm/og', name: 'Obst & Gemüse', icon: '🥬', children: [
      { id: 'lm/gemuese', name: 'Gemüse', icon: '🥕' },
      { id: 'lm/obst', name: 'Obst', icon: '🍎' },
      { id: 'lm/kraeuter', name: 'Salat & Kräuter', icon: '🌿' },
    ] },
    { id: 'lm/milch', name: 'Molkerei & Eier', icon: '🥛' },
    { id: 'lm/aufschnitt', name: 'Käse, Wurst & Feinkost', icon: '🧀' },
    { id: 'lm/fleisch', name: 'Fleisch & Fisch (frisch)', icon: '🥩' },
    { id: 'lm/brot', name: 'Brot & Backwaren', icon: '🥖' },
    { id: 'lm/streich', name: 'Streichgut', icon: '🧈' },
    { id: 'lm/fruehstueck', name: 'Müsli & Cerealien', icon: '🥣' },
    { id: 'lm/vorrat', name: 'Nudeln, Reis & Getreide', icon: '🍝' },
    { id: 'lm/konserven', name: 'Konserven & Gläser', icon: '🥫', children: [
      { id: 'lm/konserven/gemuese', name: 'Gemüse & Hülsenfrüchte', icon: '🫘' },
      { id: 'lm/konserven/obst', name: 'Obst & Kompott', icon: '🍑' },
      { id: 'lm/konserven/sauer', name: 'Sauer Eingelegtes', icon: '🥒' },
      { id: 'lm/konserven/fisch', name: 'Fischkonserven', icon: '🐟' },
      { id: 'lm/konserven/fleisch', name: 'Fleisch & Wurst', icon: '🌭' },
      { id: 'lm/konserven/fertig', name: 'Suppen & Fertiggerichte', icon: '🍲' },
    ] },
    { id: 'lm/wuerzen', name: 'Saucen, Öle & Gewürze', icon: '🧂' },
    { id: 'lm/backen', name: 'Backzutaten', icon: '🧁' },
    { id: 'lm/tk', name: 'Tiefkühl', icon: '❄️' },
    { id: 'lm/suess', name: 'Süßes & Snacks', icon: '🍫' },
  ] },
  { id: 'getraenke', name: 'Getränke', icon: '🥤', children: [
    { id: 'getraenke/wasser', name: 'Wasser', icon: '💧' },
    { id: 'getraenke/soft', name: 'Softdrinks & Säfte', icon: '🧃' },
    { id: 'getraenke/bier', name: 'Bier', icon: '🍺' },
    { id: 'getraenke/wein', name: 'Wein & Sekt', icon: '🍷' },
    { id: 'getraenke/spirit', name: 'Spirituosen', icon: '🥃' },
    { id: 'getraenke/heiss', name: 'Kaffee, Tee & Kakao', icon: '☕' },
  ] },
  { id: 'drogerie', name: 'Drogerie & Haushalt', icon: '🧴', children: [
    { id: 'drogerie/pflege', name: 'Körperpflege', icon: '🧼' },
    { id: 'drogerie/gesundheit', name: 'Gesundheit & Medizin', icon: '💊' },
    { id: 'drogerie/haushalt', name: 'Putzen & Haushalt', icon: '🧽' },
    { id: 'drogerie/waesche', name: 'Wäsche', icon: '🧺' },
    { id: 'drogerie/papier', name: 'Papier, Folien & Beutel', icon: '🧻' },
  ] },
  { id: 'tabak', name: 'Tabak & Zubehör', icon: '🚬' },
  { id: 'kleidung', name: 'Kleidung & Reise', icon: '👕', children: [
    { id: 'kleidung/kleider', name: 'Kleidung', icon: '👕' },
    { id: 'kleidung/reise', name: 'Reisezubehör', icon: '🧳' },
  ] },
  { id: 'baumarkt', name: 'Baumarkt & Werkzeug', icon: '🛠️' },
  { id: 'elektro', name: 'Elektrogeräte', icon: '🔌' },
  { id: 'angeln', name: 'Angeln & Camping', icon: '🎣', children: [
    { id: 'angeln/geraet', name: 'Angelzeug', icon: '🪝' },
    { id: 'angeln/koeder', name: 'Köder & Futter', icon: '🪱' },
    { id: 'angeln/camping', name: 'Camping & Lager', icon: '⛺' },
    { id: 'angeln/kleidung', name: 'Kleidung & Wetterschutz', icon: '🧥' },
  ] },
  { id: 'sonstiges', name: 'Sonstiges', icon: '📦' },
];
const CAT_BY_ID = {};
(function walk(list, parent) { list.forEach(c => { c.parent = parent; CAT_BY_ID[c.id] = c; if (c.children) walk(c.children, c); }); })(CATS, null);
const catName = id => { let c = CAT_BY_ID[id]; if (!c) return 'Sonstiges'; const p = []; for (; c; c = c.parent) p.unshift(c.name); return p.join(' › '); };
/* Stichwörter für die automatische Zuordnung neuer Punkte (Teilwort, klein geschrieben; das längste passende gewinnt) */
const CAT_WORDS = {
  'lm/gemuese': ['rote bete', 'tomate', 'paprika', 'gurke', 'zwiebel', 'kartoffel', 'knoblauch', 'möhre', 'karotte', 'zucchini', 'brokkoli', 'blumenkohl', 'spinat', 'lauch', 'porree', 'champignon', 'pilz', 'kohl', 'aubergine', 'erbse', 'bohne', 'radieschen', 'sellerie', 'kürbis', 'ingwer', 'suppengemüse', 'avocado', 'süßkartoffel', 'frühlingszwiebel', 'spargel', 'fenchel'],
  'lm/obst': ['rhabarber', 'apfel', 'äpfel', 'banane', 'orange', 'mandarine', 'zitrone', 'limette', 'birne', 'traube', 'beere', 'kiwi', 'ananas', 'mango', 'melone', 'pfirsich', 'nektarine', 'pflaume', 'kirsche', 'obst', 'clementine', 'grapefruit'],
  'lm/kraeuter': ['salat', 'rucola', 'eisberg', 'feldsalat', 'petersilie', 'basilikum', 'schnittlauch', 'koriander', 'dill', 'minze', 'kräuter', 'romana'],
  'lm/milch': ['milch', 'sahne', 'schmand', 'joghurt', 'quark', 'crème', 'creme', 'ei', 'eier', 'kefir', 'buttermilch', 'schlagsahne', 'skyr', 'pudding', 'alpro'],
  'lm/aufschnitt': ['fleischwurst', 'käse', 'cheddar', 'gouda', 'feta', 'mozzarella', 'parmesan', 'aufschnitt', 'wurst', 'salami', 'schinken', 'mortadella', 'camembert', 'frischkäse', 'emmentaler', 'halloumi', 'schafskäse', 'butterkäse', 'fleischsalat', 'eiersalat', 'kartoffelsalat', 'krautsalat', 'feinkost'],
  'lm/fleisch': ['fleisch', 'hack', 'hähnchen', 'huhn', 'pute', 'schnitzel', 'steak', 'gulasch', 'bacon', 'speck', 'lachs', 'fisch', 'garnele', 'bratwurst', 'geschnetzeltes', 'sucuk', 'kotelett', 'filet'],
  'lm/streich': ['butterschmalz', 'butter', 'margarine', 'streichfein', 'knoblauchbutter', 'halbfettbutter', 'hummus', 'nutella', 'marmelade', 'konfitüre', 'honig', 'kräuterbutter', 'aufstrich', 'erdnussbutter', 'leberwurst', 'pflaumenmus', 'sirup'],
  'lm/fruehstueck': ['müsli', 'cornflakes', 'haferflocken', 'granola', 'cerealien', 'flakes', 'porridge', 'knuspermüsli', 'schokomüsli'],
  'lm/brot': ['brot', 'brötchen', 'toast', 'baguette', 'croissant', 'kuchen', 'brezel', 'wraps', 'tortilla', 'zwieback'],
  'lm/vorrat': ['nudel', 'spaghetti', 'penne', 'fusilli', 'tagliatelle', 'lasagne', 'reis', 'gnocchi', 'klöße', 'linsen', 'couscous', 'bulgur', 'quinoa', 'kartoffelpüree', 'semmelbrösel', 'paniermehl', 'speisen', 'proviant'],
  'lm/konserven': ['dose', 'konserve', 'im glas', 'eingelegt', 'eingemacht'],
  'lm/konserven/gemuese': ['geschälte tomaten', 'gehackte tomaten', 'tomaten geschält', 'tomaten gehackt', 'tomaten passiert', 'passierte', 'stückige tomaten', 'kidney', 'mais', 'kichererbse', 'weiße bohnen', 'baked beans', 'erbsen und möhren', 'erbsen & möhren', 'tomatenmark'],
  'lm/konserven/obst': ['pfirsiche', 'schattenmorelle', 'apfelmus', 'kompott', 'fruchtcocktail', 'mandarin-orangen', 'aprikosen', 'preiselbeere'],
  'lm/konserven/sauer': ['gewürzgurke', 'gurken im glas', 'saure gurke', 'cornichon', 'oliven', 'sauerkraut', 'silberzwiebel', 'kapern', 'peperoni', 'jalapeño', 'jalapeno', 'mixed pickles', 'rotkohl im glas', 'rote bete im glas', 'rote bete glas', 'getrocknete tomaten'],
  'lm/konserven/fisch': ['thunfisch', 'sardine', 'makrele', 'hering', 'rollmops', 'brathering', 'sardelle', 'ölsardine'],
  'lm/konserven/fleisch': ['würstchen', 'wiener', 'corned beef', 'frühstücksfleisch', 'leberkäse', 'schmalz'],
  'lm/konserven/fertig': ['ravioli', 'eintopf', 'chili con carne', 'suppe', 'terrine', 'fertiggericht', 'instant'],
  'lm/wuerzen': ['asiatische gewürze', 'fischsauce', 'austernsauce', 'hoisin', 'reisessig', 'mirin', 'sambal', 'sternanis', 'szechuan', 'fünf-gewürze', 'ingwerpulver', 'sesam', 'salz', 'pfeffer', 'gewürz', 'paprikapulver', 'öl', 'olivenöl', 'essig', 'soße', 'sauce', 'pesto', 'brühe', 'fond', 'ketchup', 'senf', 'mayo', 'mayonnaise', 'remoulade', 'sojasoße', 'soßenbinder', 'grillsoße', 'curry', 'zimt', 'oregano'],
  'lm/backen': ['raspelschokolade', 'schokostreusel', 'mehl', 'zucker', 'backpulver', 'hefe', 'stärke', 'vanillezucker', 'puderzucker', 'kakaopulver', 'backmischung', 'kuvertüre', 'gelatine', 'streusel', 'natron', 'mandeln gemahlen'],
  'lm/tk': ['tiefkühl', 'tk ', 'tkp', 'pizza', 'pommes', 'fischstäbchen', 'kroketten', 'rahmspinat', 'eiswürfel', 'eis', 'flammkuchen'],
  'lm/suess': ['süßes', 'süßigkeit', 'schoko', 'chips', 'snack', 'keks', 'butterkeks', 'gummibär', 'fruchtgummi', 'bonbon', 'colakracher', 'nüsse', 'erdnüsse', 'flips', 'salzstangen', 'nachos', 'popcorn', 'kaugummi', 'riegel', 'cracker'],
  'getraenke': ['getränk'],
  'getraenke/wasser': ['wasser', 'sprudel'],
  'getraenke/soft': ['apfelsaft', 'orangensaft', 'o-saft', 'multivitaminsaft', 'traubensaft', 'cola', 'fanta', 'sprite', 'spezi', 'saft', 'limo', 'schorle', 'eistee', 'energy', 'tonic', 'ginger ale', 'nektar'],
  'getraenke/bier': ['bier', 'radler', 'pils', 'weizen', 'alster'],
  'getraenke/wein': ['wein', 'sekt', 'prosecco', 'champagner', 'secco', 'rosé'],
  'getraenke/spirit': ['gin tonic', 'gin', 'whisky', 'whiskey', 'vodka', 'wodka', 'rum', 'likör', 'schnaps', 'korn', 'jägermeister', 'aperol', 'tequila', 'ouzo'],
  'getraenke/heiss': ['kamillentee', 'pfefferminztee', 'halswohltee', 'früchtetee', 'kräutertee', 'tee', 'kaffee', 'espresso', 'kakao', 'kaffeepads', 'kapseln', 'cappuccino', 'kaffeesahne', 'kaffeeweißer'],
  'drogerie/pflege': ['kamm', 'haarbürste', 'deo', 'dusch', 'shampoo', 'spülung', 'zahn', 'rasier', 'seife', 'creme ', 'feuchtie', 'feuchte tücher', 'taschentücher', 'wattepads', 'wattestäbchen', 'tampon', 'binden', 'sonnencreme', 'lotion', 'haarspray', 'haargel', 'aftershave', 'bodylotion', 'lippenpflege', 'mundspülung', 'parfum', 'nagelschere', 'bart'],
  'drogerie/gesundheit': ['medizin', 'medikament', 'tabletten', 'pflaster', 'ibuprofen', 'paracetamol', 'aspirin', 'nasenspray', 'halsbonbon', 'vitamin', 'fieberthermometer', 'desinfektion', 'verband', 'schlafmaske', 'cpap', 'kondome'],
  'drogerie/haushalt': ['reiniger', 'spüli', 'spülmittel', 'tabs', 'wc', 'schwamm', 'lappen', 'reinigungstücher', 'entkalker', 'glasreiniger', 'scheuermilch', 'klarspüler', 'spülmaschinensalz', 'kerze', 'teelicht', 'feuerzeug'],
  'drogerie/waesche': ['waschmittel', 'weichspüler', 'fleckentferner', 'hygienespüler', 'wäsche', 'farbfangtücher'],
  'drogerie/papier': ['klopapier', 'toilettenpapier', 'küchenrolle', 'müllbeutel', 'müll', 'backpapier', 'alufolie', 'frischhalte', 'gefrierbeutel', 'servietten', 'zewa', 'butterbrotpapier'],
  'tabak': ['tabak', 'turnbox', 'kimme', 'blättchen', 'papers', 'filter', 'zigarette', 'stopfer', 'drehmaschine', 'tips'],
  'kleidung/kleider': ['bademantel', 'boxershort', ' schal ', 'wollschal', 'schaal', 'crocs', 'sneaker', 'capy', 'cappy', 'schuhe', 'kleidung', 'strickjacke', 'pullover', 't-shirt', 'shirt', 'socken', 'unterhose', 'unterwäsche', 'hose', 'jeans', 'jacke', 'schuhe', 'schlafanzug', 'pyjama', 'badehose', 'gürtel', 'hemd', 'kleidung'],
  'kleidung/reise': ['kulturbeutel', 'koffer', 'rucksack', 'reisepass', 'ausweis', 'reiseadapter', 'nackenkissen', 'sonnenbrille', 'handtuch', 'reisetasche'],
  'baumarkt': ['schraube', 'dübel', 'nagel', 'bohrer', 'farbe', 'pinsel', 'kleber', 'silikon', 'werkzeug', 'hammer', 'säge', 'zange', 'klebeband', 'erde', 'dünger', 'leiste', 'holz', 'lack', 'schraubendreher', 'akkuschrauber'],
  'elektro': ['kabel', 'ladegerät', 'akku', 'lampe', 'glühbirne', 'leuchtmittel', 'adapter', 'stecker', 'mehrfachsteckdose', 'kopfhörer', 'headset', 'maus', 'tastatur', 'usb', 'hdmi', 'föhn', 'toaster', 'wasserkocher', 'batterie', 'knopfzelle', 'powerbank', 'trimmer', 'smartwatch'],
  'angeln/geraet': ['kunstköder-montagen', 'kunstköder-zubehör', 'jigkopf', 'jigköpfe', 'offset-haken', 'texas-rig', 'carolina-rig', 'dropshot', 'cheburashka', 'ned-rig', 'free-rig', 'wacky', 'split shot', 'alabama', 'stinger', 'sprengring', 'snaps', 'fluorocarbon', 'stahlvorfach', 'titanvorfach', 'schonhaken', 'rassel', 'rute', 'ruten', 'rodpod', 'kescher', 'angelrolle', 'vorfach', 'angelhaken', 'bissanzeiger', 'angelschein', 'angelschnur', 'blei', 'wirbel', 'pose', 'hakenlöser', 'abhakmatte', 'wathose', 'rutenhalter', 'banksticks', 'drilling', 'einzelhaken', 'geflochtene', 'monofil', 'futterkorb', 'futterkörbe', 'knicklicht', 'lösezange', 'gaff', 'rachensperre', 'arterienklemme', 'schlagholz', 'priest', 'maßband', 'waage', 'waidgerecht', 'gerätekoffer', 'angelrucksack', 'rutentasche', 'angelkoffer'],
  'angeln/koeder': ['gummiköder', 'shad', 'twister', 'pintail', 'senko', 'creature bait', 'gummikrebs', 'swimbait', 'gummifrosch', 'crankbait', 'minnow', 'twitchbait', 'jerkbait', 'glidebait', 'gliederwobbler', 'lipless', 'popper', 'oberflächenköder', 'metallköder', 'spinnerbait', 'chatterbait', 'tailspinner', 'zocker', 'pilker', 'blade bait', 'bucktail', 'rubber jig', 'streamer', 'jigs & fliegen', 'kunstköder', 'köderbox', 'köfi', 'köderfisch', 'köder', 'wurm', 'würmer', 'maden', 'futter', 'boilie', 'predator', 'mais für', 'pellets', 'lockstoff', 'gummifisch', 'blinker', 'wobbler'],
  'angeln/camping': ['zelt', 'kühlbox', 'stuhl', 'angelstuhl', 'angelzelt', 'camping', 'schlafsack', 'isomatte', 'bollerwagen', 'eimer', 'sitzauflage', 'taschenwärmer', 'gaskocher', 'kühlakku', 'stirnlampe', 'campingtisch', 'liege', 'heringe', 'kartusche'],
  'angeln/kleidung': ['regenjacke', 'gummistiefel', 'wathose', 'cappy', 'polbrille', 'mütze', 'handschuh', 'thermo', 'regenhose', 'watstiefel'],
};
/* Rubrik eines Rezepts: erst die Zuordnung aus dem Kochbuch (gleicher Titel), dann Stichwortregeln
   (erste passende gewinnt, erst im Titel, dann Fleischsorten in den Zutaten); sonst bleibt es unter „Rezepte“.
   Ziel jeder Regel ist ein Pfad unter lm/rezepte/ aus REZ_TREE (tools/rubriken.py prüft das). */
const REZ_RULES = [
  ['drinks/alkoholfrei/smoothies-und-shakes/eisshakes', /^(?=.*shake)(?=.*((^|[^a-zäöüß])eis([^a-zäöüß]|$)|eis-|oreo))/],
  ['drinks/alkoholfrei/smoothies-und-shakes/milchshakes', /shake/],
  ['drinks/alkoholfrei/smoothies-und-shakes/gruene-smoothies', /grüner? .*smoothie|green smoothie|smoothie.*(spinat|grünkohl|romana|gurke)|(spinat|grünkohl|romana|gurken).*smoothie/],
  ['drinks/alkoholfrei/smoothies-und-shakes/obst-smoothies', /smoothie|lassi\b/],
  ['drinks/alkoholfrei/cocktail-florida', /florida|st\.? kitts|cocktail mit kräuterlimonade/], ['drinks/alkoholfrei/limonaden', /limonade/],
  ['drinks/alkoholfrei/bowlen', /bowle.*(free|alkoholfrei|virgin|ipanema|kinder)|(alkoholfrei|virgin|ipanema|kinder).*bowle/],
  ['drinks/alkoholhaltig/bowlen', /bowle/], ['drinks/alkoholhaltig/likoere', /likör|limes\b/], ['drinks/alkoholhaltig/punsch-und-gluehwein', /punsch|glühwein/],
  ['drinks/alkoholfrei/eistee', /eistee/],
  ['drinks/alkoholfrei/virgin-mojito', /mosquito|virgin mojito|mojito.*alkoholfrei/], ['drinks/alkoholfrei/virgin-caipirinha', /virgin caipi|caipirinha.*(alkoholfrei|free)/],
  ['drinks/alkoholfrei/virgin-colada', /virgin colada|colada.*alkoholfrei/], ['drinks/alkoholfrei/sunrise', /sonnenaufgang|driver sunrise/],
  ['drinks/alkoholfrei/sex-on-the-beach-alkoholfrei', /sex on the road|safer\)? sex|sex on the beach.*alkoholfrei/],
  ['drinks/alkoholfrei', /alkoholfrei|virgin|\bsafer\b|driver|ipanema|ginger beer|ohne alkohol/],
  ['drinks/alkoholhaltig/cocktails-und-longdrinks/passion-fruit-mojito', /(passion|maracuja|erdbeer|himbeer|mango|frucht).*mojito/],
  ['drinks/alkoholhaltig/cocktails-und-longdrinks/lagerita', /lagerita|bier-?mojito/], ['drinks/alkoholhaltig/cocktails-und-longdrinks/klassischer-mojito', /^mojito$|klassischer mojito/],
  ['drinks/alkoholhaltig/cocktails-und-longdrinks', /^(?!.*(sauce|soße|sosse|cream|kuchen|torte|marinade|glasur|braten|steak|rippchen|ribs|creme|dessert|tiramisu|pralin|pizza|flammkuchen|salat|suppe|auflauf|nudel|pasta|eis\b)).*(cocktail|longdrink|highball|shooter|mojito|colada|caipirinha|margarita|daiquiri|spritz|sour\b|mai tai|sunrise|cuba libre|iced? tea|sex on the beach|bloody mary|dark and stormy|moscow mule|negroni|paloma|batanga|breeze|larceny|bastard|pimm|fizz|\bgin\b|wodka|vodka|whiske?y|bourbon|tequila|\brum\b)/],
  ['gewuerze/gewuerzmischungen', /gewürz|würzmischung/],
  ['desserts', /milchreis|grießbrei|paradiescreme/],
  ['grundlagen', /^(?!.*(soße|sauce)).*(fond\b|grundrezept|brühe selbst)/],
  ['suppen/gulaschsuppen', /gulaschsuppe/], ['suppen/partysuppen', /partysuppe/], ['eintoepfe/linseneintopf', /linsensuppe|linseneintopf/],
  ['pizza/flammkuchen', /flammkuchen/], ['pizza/pizzabroetchen', /pizzabrötchen/], ['pizza/teige', /pizzateig/], ['pizza/pizza-und-calzone', /pizza|calzone/],
  ['auflaeufe/lasagne', /lasagne/], ['auflaeufe/nudelauflaeufe', /nudelauflauf|nudel-auflauf/],
  ['auflaeufe/gemuese', /gemüseauflauf|gemüse-auflauf|zucchini-?auflauf|parmigiana|gemüsegratin/], ['auflaeufe', /auflauf|gratin|cannelloni/],
  ['asiatisch/suppen', /ramen|pho\b|miso/],
  ['asiatisch/salate', /(vietnames|thai|asiatisch).*salat|glasnudelsalat|papayasalat/],
  ['asiatisch/nudeln-und-reis/gebratene-nudeln', /bratnudel/], ['asiatisch/nudeln-und-reis', /mie[- ]?nudel|gebratene nudeln|bratnudel|glasnudel|reisnudel|udon|soba|gebratener reis|nasi goreng|bami goreng/],
  ['asiatisch/currys', /curry|korma|tikka|masala/], ['asiatisch/teigtaschen-und-snacks', /dumpling|gyoza|frühlingsroll|sommerroll|wan ?tan/],
  ['asiatisch/wok-und-pfanne/vietnamesisches-gemuese', /(gemüse|pak choi).*vietnames|vietnames.*(gemüse|pak choi)/],
  ['asiatisch/wok-und-pfanne', /\bwok|chop suey|süß-? ?sauer|nuoc mam|gonbao|kung pao|teriyaki/], ['asiatisch', /asiatisch|vietnames|chinesisch|japanisch|thai|sushi/],
  ['eintoepfe', /eintopf|bauerntopf|untereinander|grünkohl|linsen mit spätzle/], ['suppen', /suppe|minestrone|soljanka/],
  ['dips-dressings-und-sossen', /dressing|vinaigrette/],
  ['salat/nudelsalate', /nudelsalat/], ['salat', /salat/],
  ['teig-und-backwaren', /quiche|zwiebelkuchen|tarte (à|a) la|pâte brisée|brioche|hefezopf|knödel/],
  ['vegetarisch/reibekuchen', /reibekuchen|kartoffelpuffer|rösti/], ['vegetarisch', /ratatouille|risotto|rahmwirsing|senfeier/],
  ['pasta/spaghetti-carbonara', /carbonara/], ['pasta/arrabbiata', /arrab?biata/], ['pasta/kaesespaetzle', /käsespätzle|kässpätzle|kässpatzen|käsespatzen/],
  ['pasta', /spaghetti|pasta|penne|tagliatelle|bolognese|tortellini|gnocchi|spätzle|aglio/],
  ['dips-dressings-und-sossen/sauce-hollandaise', /hollandaise|béarnaise|bearnaise/],
  ['dips-dressings-und-sossen/bratensosse', /bratenjus|bratensauce|bratensoße|dunkle (grund)?sauce|dunkle soße|\bjus\b/],
  ['dips-dressings-und-sossen', /\bdip|soße|sosse|sauce|tzatziki|aioli|guacamole|béchamel|bechamel|pesto|sour cream/],
  ['fleisch/schwein/gyros', /gyros/],
  ['pfannengerichte/pfannkuchen-und-crepes', /pfannkuchen|crêpe|crepe|pancake|eierkuchen/],
  ['pfannengerichte/pilzpfannen', /(pilz|champignon|pfifferling).*pfanne/],
  ['pfannengerichte/gemuesepfannen-mit-fleisch', /(fleisch|hähnchen|hühnchen|huhn|pute|puten|rind|schwein|hack|wurst|speck|gyros|geschnetzelt).*pfanne|pfanne.*(fleisch|hähnchen|hühnchen|huhn|pute|puten|rind|schwein|hack|wurst|speck|gyros|geschnetzelt)/],
  ['pfannengerichte/gemuesepfannen', /pfanne\b|pfannen/],
  ['desserts/tiramisu', /tiramisu/],
  ['desserts', /dessert|pudding|mousse|panna cotta|crème brûlée|creme brulee|strudel/],
  ['kuchen-und-teilchen', /kuchen|torte|tarte|nussecke|teilchen|muffin|brownie|waffel|plätzchen|keks|schnecke|spekulatius|lebkuchen|stollen/],
  ['teig-und-backwaren', /brot|brötchen|teig|focaccia|baguette/],
  ['fleisch/pferd', /pferd/], ['fleisch/lamm', /lamm/],
  ['fleisch/kalb/kalbsbraten', /kalbs.*braten/], ['fleisch/kalb', /kalb|saltimbocca|ossobuco|osso buco|vitello|wiener schnitzel/],
  ['fleisch/gefluegel/pute', /pute/],
  ['fleisch/gefluegel/gans-und-ente/gaensebraten', /gans\b|gänse/], ['fleisch/gefluegel/gans-und-ente/entenbraten', /(^|[^a-zäöüß])ente/],
  ['fleisch/gefluegel/haehnchen/keulen-und-schenkel', /hähnchenkeule|hähnchenschenkel|chicken wings|drumstick/],
  ['fleisch/gefluegel/haehnchen', /huhn|hähnchen|hühn|chicken|geflügel|coq au vin|frikassee/],
  ['fleisch/wild/reh/rehkeule', /rehkeule/], ['fleisch/wild/reh/rehruecken', /rehrücken/], ['fleisch/wild/reh', /(^|[^a-zäöüß])reh/],
  ['fleisch/wild/hirsch', /hirsch/], ['fleisch/wild/wildschwein', /wildschwein/], ['fleisch/wild', /(^|[^a-zäöüß])wild/],
  ['vegetarisch', /(vegetarisch|vegan).*(frikadell|bulette|hack|burger)/], ['fleisch/hackfleisch/hackbraten', /hackbraten/], ['fleisch/hackfleisch/kohlrouladen', /kohlroulade|wirsingroulade|krautwickel|kohlwickel/],
  ['fleisch/hackfleisch', /hack|frikadelle|bulette|köttbullar|klopse|gefüllte paprika/],
  ['fleisch/schwein/rollbraten', /rollbraten/], ['fleisch/schwein/schweinebraten', /schweinebraten|krustenbraten|salzbraten|spanferkel/],
  ['fleisch/schwein', /szegediner|schweinegulasch|rollbraten|schnitzel|pulled pork|spare ?ribs|rippchen|haxe|eisbein/],
  ['fleisch/rind/rouladen', /roulade/], ['fleisch/rind/braten', /rinderbraten|schmorbraten/],
  ['fleisch/rind', /rind|beef|steak|sauerbraten|roastbeef|rostbraten|bourguignon|tafelspitz|wellington|(^|[^a-zäöüß])gulasch/],
  ['fleisch/schwein/filet', /schweinefilet|filet|medaillon/], ['fleisch/schwein', /schwein|gulasch|kotelett|bratwurst|(?<!ge)braten|speck|schinken|sucuk/],
  ['vegetarisch', /vegetarisch|vegan/],
];
const REZ_MEAT = new Set(['fleisch/pferd', 'fleisch/lamm', 'fleisch/kalb', 'fleisch/schwein/gyros', 'fleisch/gefluegel/pute', 'fleisch/gefluegel/gans-und-ente', 'fleisch/gefluegel/haehnchen', 'fleisch/wild', 'fleisch/hackfleisch', 'fleisch/rind', 'fleisch/schwein']);
const rezNorm = s => (String(s).toLowerCase().replace(/ß/g, 'ss').replace(/&/g, ' und ').replace(/[éèêë]/g, 'e').replace(/[àâá]/g, 'a').replace(/[îïí]/g, 'i').replace(/[ôó]/g, 'o').replace(/[ûùú]/g, 'u').replace(/ç/g, 'c').replace(/ñ/g, 'n').match(/[a-z0-9äöü]+/g) || []).join(' ');
/* Gerichtsgruppe unter einer Rubrik suchen: Name der Untergruppe (oder ein Teil vor/nach „und“) kommt im Titel vor,
   Wörter auch gebeugt oder als Teil eines zusammengesetzten Worts (Kartoffelsalat ~ Kartoffelsalate, Pilzrahmsoße ~ Rahmsoße) */
const REZ_STOP = new Set(['mit', 'im', 'in', 'vom', 'von', 'der', 'die', 'das', 'au', 'a', 'la', 'le', 'de', 'di', 'al', 'alla', 'nach', 'art']);
const REZ_SYN = { fleisch: /^(fleisch|rind|schwein|hähnchen|hühnchen|huhn|hühner|pute|puten|hack|lamm|ente|speck|wurst|gyros|geschnetzelt)/, gemüse: /^(gemüse|pak|choi|möhre|karotte|paprika|brokkoli|zucchini|bohne|erbse|kohl|spinat|lauch|porree)/ };
function rezWordHit(w, ws) {
  if (REZ_SYN[w] && ws.some(t => REZ_SYN[w].test(t))) return true;
  return ws.some(t => {
    if (t === w || (t.startsWith(w) && w.length >= 4) || (t.endsWith(w) && w.length >= 5)) return true;
    if (w.startsWith(t) && t.length >= 3 && w.length - t.length <= 2) return true;
    let i = 0; while (i < t.length && t[i] === w[i]) i++;
    return t.length >= 6 && w.length >= 6 && Math.abs(t.length - w.length) <= 2 && i >= Math.min(t.length, w.length) - 2;   // vietnamesischer ~ vietnamesisches, whisky ~ whiskey
  });
}
const rezWords = s => rezNorm(s).split(' ').filter(Boolean).map(w => w.replace(/sauce$/, 'sosse').replace(/^sahnes/, 'rahms'));
function rezDescend(id, title) {
  const w0 = rezWords(title), ws = w0.concat(w0.slice(1).map((w, i) => w0[i] + w));   // auch zusammengezogen: Käse-Sauce ~ Käsesoße
  for (let c = CAT_BY_ID[id]; c && c.children; ) {
    let best = null, bl = 0;
    c.children.forEach(k => rezNorm(k.name).split(' und ').forEach(alt => {
      const kw = rezWords(alt).filter(w => !REZ_STOP.has(w));
      if (kw.length && kw.every(w => rezWordHit(w, ws)) && alt.length > bl) { best = k; bl = alt.length; }
    }));
    if (!best) break;
    id = best.id; c = best;
  }
  return id;
}
function rezeptCat(title, subs) {
  const hit = REZ_MAP[rezNorm(title)];
  if (hit && CAT_BY_ID[hit]) return hit;
  const t = norm(title), z = (subs || []).map(x => norm(typeof x === 'string' ? x : (x.title || ''))).join(' | ');
  const h = t.split(/ (?:mit|in|im|auf|an|aus|zu|nach|vom|von) /)[0];   // „Rinderbraten mit Rotweinsauce“: erst das Gericht vor „mit“
  const r = REZ_RULES.find(([c, re]) => re.test(h) && CAT_BY_ID['lm/rezepte/' + c]) || REZ_RULES.find(([c, re]) => re.test(t) && CAT_BY_ID['lm/rezepte/' + c]) || REZ_RULES.find(([c, re]) => REZ_MEAT.has(c) && re.test(z));
  return r ? rezDescend('lm/rezepte/' + r[0], title) : 'lm/rezepte';
}
function guessCat(title, hasSubs, subs) {
  const known = state && state.known[norm(title)];
  if (known && known.cat && CAT_BY_ID[known.cat]) return known.cat.startsWith('lm/rezepte') && !known.catSet ? rezeptCat(title, subs || known.subs) : known.cat;
  const t = ' ' + norm(title) + ' ';
  let best = null, bestLen = 0, inner = null, innerLen = 0; // inner: bester Treffer ohne die bloßen Konserven-Wörter
  Object.entries(CAT_WORDS).forEach(([cat, words]) => words.forEach(w => {
    const hit = w.length <= 3 ? new RegExp('[^a-zäöüß]' + w).test(t) : t.includes(w); // kurze Wörter nur am Wortanfang
    if (hit && w.length > bestLen) { best = cat; bestLen = w.length; }
    if (hit && cat !== 'lm/konserven' && w.length > innerLen) { inner = cat; innerLen = w.length; }
  }));
  // Dose, Glas & Co. gehören immer zu den Konserven, nie zu den frischen Rubriken
  if (/(^|[^a-zäöüß])(dosen?|gläser|glas|konserven?|eingemacht\w*|eingelegt\w*)([^a-zäöüß]|$)/.test(t) && !(best || '').startsWith('lm/konserven/')) {
    best = inner;
    const fish = /fisch|lachs|thun|hering|makrele|sardin|sardell|garnele/.test(t);
    best = fish ? 'lm/konserven/fisch'
      : ({ 'lm/gemuese': 'lm/konserven/gemuese', 'lm/kraeuter': 'lm/konserven/gemuese', 'lm/vorrat': 'lm/konserven/gemuese', 'lm/obst': 'lm/konserven/obst',
           'lm/fleisch': 'lm/konserven/fleisch', 'lm/aufschnitt': 'lm/konserven/fleisch' })[best] || (best && best.startsWith('lm/') ? best : 'lm/konserven');
  }
  // Punkte mit Unterpunkten sind Rezepte – außer ein Stichwort außerhalb der Lebensmittel passt (z. B. Batterien, Getränke)
  if (hasSubs && (!best || best.startsWith('lm/'))) return rezeptCat(title, subs);
  return best || 'sonstiges';
}
// „Rezepte“ ohne Kapitel (ältere Einträge) wird ins passende Kapitel einsortiert
const itemCat = it => (it.cat && CAT_BY_ID[it.cat]) ? (it.cat.startsWith('lm/rezepte') && !it.catSet ? rezeptCat(it.title, it.subs) : it.cat) : guessCat(it.title, it.subs && it.subs.length, it.subs);
const knownCat = k => (k.cat && CAT_BY_ID[k.cat]) ? (k.cat.startsWith('lm/rezepte') && !k.catSet ? rezeptCat(k.title, k.subs) : k.cat) : guessCat(k.title, k.subs && k.subs.length, k.subs);

/* ---------- Daten ---------- */
let state = load();
const ui = { list: state.ui.list, view: state.ui.list ? 'list' : 'home', expanded: new Set(), showDone: false, sel: -1, suggestions: [], catOpen: new Set(JSON.parse(localStorage.getItem('todo-ui-cats') || '[]')), showMenu: false, menuList: localStorage.getItem('todo-ui-menulist') || '', menuTiles: localStorage.getItem('todo-ui-menuview') !== 'list', menuFav: localStorage.getItem('todo-ui-menufav') === '1', favEdit: false };
const saveCatOpen = () => localStorage.setItem('todo-ui-cats', JSON.stringify([...ui.catOpen]));
let undoSnap = null, toastTimer = null;

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.lists)) return Object.assign({ items: [], known: {}, ui: {} }, s);
  } catch (e) { /* defekte Daten: neu anfangen */ }
  const id = uid();
  return { version: 1, fresh: true, lists: [{ id, name: 'Einkaufen', emoji: '🛒', created: Date.now() }], items: [], known: {}, deleted: {}, ui: { list: id } };
}
function save() {
  state.ui = { list: ui.list };
  stamp();
  localStorage.setItem(KEY, JSON.stringify(state));
  syncPush();
}
function snapshot() { undoSnap = JSON.stringify(state); }

const listById = id => state.lists.find(l => l.id === id);
const itemById = id => state.items.find(i => i.id === id);
const itemsOf = id => state.items.filter(i => i.listId === id);

/* bekannte Punkte merken: Titel, Häufigkeit, zuletzt benutzt, zuletzt benutzte Unterpunkte */
function remember(title, subs, isSub) {
  const k = norm(title);
  if (!k) return;
  const isNew = !state.known[k];
  const e = state.known[k] || { title: title.trim(), count: 0, last: 0 };
  e.title = title.trim();
  e.count++;
  e.last = Date.now();
  if (isSub) { if (isNew) e.sub = true; } // was schon im Katalog steht, bleibt dort, auch wenn es als Zutat benutzt wird
  else delete e.sub;
  if (subs && subs.length) e.subs = subs.slice();
  state.known[k] = e;
}
/* in welchen Listen ein Punkt schon vorkam (bleibt auch nach dem Löschen erhalten) */
function noteList(title, listId) {
  const k = state.known[norm(title)]; if (!k || !listId) return;
  k.lists = k.lists || [];
  if (!k.lists.includes(listId)) k.lists.push(listId);
}
function rememberSubs(item) {
  const k = norm(item.title), e = state.known[k];
  if (e) e.subs = item.subs.map(s => s.title);
}

/* ---------- Aktionen ---------- */
function addItem(title, subTitles, portionen, portEinheit) {
  title = title.trim();
  if (!title || !ui.list) return;
  snapshot();
  const subs = (subTitles || []).map(t => ({ id: uid(), title: t, done: false }));
  const it = { id: uid(), listId: ui.list, title, done: false, star: false, created: Date.now(), subs, cat: guessCat(title, subs.length, subs) };
  if (portionen > 0) { it.portionen = portionen; if (portEinheit && portEinheit !== 'Portionen') it.portEinheit = portEinheit; }
  state.items.push(it);
  remember(title, subTitles);
  if (portionen > 0) { const kk = state.known[norm(title)]; kk.portionen = portionen; if (it.portEinheit) kk.portEinheit = it.portEinheit; else delete kk.portEinheit; }
  state.known[norm(title)].cat = it.cat;
  noteList(title, ui.list);
  save(); renderList();
  scrollToItem(it.id);
}
function reopenItem(it) {
  snapshot();
  it.done = false; it.doneAt = null; it.created = Date.now();
  it.subs.forEach(s => s.done = false);
  remember(it.title, it.subs.map(s => s.title));
  save(); renderList();
  scrollToItem(it.id);
  toast(`„${it.title}“ wieder aufgenommen`);
}
function toggleItem(id) {
  const it = itemById(id); if (!it) return;
  snapshot();
  it.done = !it.done;
  it.doneAt = it.done ? Date.now() : null;
  it.subs.forEach(s => s.done = it.done);
  save(); render();
  if (it.done) toast(`„${it.title}“ erledigt`, true);
}
function toggleSub(itemId, subId) {
  const it = itemById(itemId); if (!it) return;
  const s = it.subs.find(x => x.id === subId); if (!s) return;
  snapshot();
  s.done = !s.done;
  const all = it.subs.every(x => x.done);
  if (all && !it.done) { it.done = true; it.doneAt = Date.now(); toast(`Alle Unterpunkte erledigt – „${it.title}“ abgehakt`, true); }
  else if (!all && it.done) { it.done = false; it.doneAt = null; }
  save(); render();
}
function addSub(itemId, title) {
  const it = itemById(itemId); title = title.trim();
  if (!it || !title) return;
  snapshot();
  it.subs.push({ id: uid(), title, done: false });
  if (it.done) { it.done = false; it.doneAt = null; }
  remember(title, null, true);
  rememberSubs(it);
  save(); render();
}
function deleteSub(itemId, subId) {
  const it = itemById(itemId); if (!it) return;
  snapshot();
  it.subs = it.subs.filter(s => s.id !== subId);
  rememberSubs(it);
  save(); render();
  toast('Unterpunkt gelöscht', true);
}
function deleteItem(id) {
  const it = itemById(id); if (!it) return;
  snapshot();
  state.items = state.items.filter(i => i.id !== id);
  save(); render();
  toast(`„${it.title}“ gelöscht`, true);
}
function undo() {
  if (!undoSnap) return;
  state = JSON.parse(undoSnap); undoSnap = null;
  save(); render(); hideToast();
}

/* ---------- Darstellung ---------- */
function render() {
  renderNav();
  const app = $('#app');
  app.classList.toggle('in-list', ui.view === 'list');
  app.classList.toggle('in-search', ui.view === 'search');
  $('#view-list').hidden = ui.view !== 'list' || !listById(ui.list);
  $('#view-search').hidden = ui.view !== 'search';
  $('#view-empty').hidden = !$('#view-list').hidden || ui.view === 'search';
  if (ui.view === 'list') renderList();
  if (ui.view === 'search') renderSearch();
}

/* ---------- Stile (Einstellung je Gerät) ----------
   karten = Karten mit Vorschau (Standard), welle = Verlauf mit Welle, dunkel = Dunkel & Leuchtfarben.
   Jede Liste hat eine eigene Farbe (--lc, sanft --lcs), die sich in der Liste fortsetzt. */
const THEMES = {
  karten: { name: 'Karten mit Vorschau', desc: 'Grün, Karten mit farbiger Kante, nächste Punkte als Chips', meta: '#2b7a5a', sw: ['#2b7a5a', '#eef2f1', '#ff8a5b', '#4f8cff'] },
  welle: { name: 'Verlauf mit Welle', desc: 'Farbverlauf mit Welle, Kennzahlen, runde Pillen mit Fortschrittsring', meta: '#1e9e78', sw: ['#1e9e78', '#2f6fd6', '#f4f6fb', '#b05cff'] },
  dunkel: { name: 'Dunkel & Leuchtfarben', desc: 'Dunkler Hintergrund, Leuchtfarbe je Liste, Fortschrittsringe', meta: '#14161c', sw: ['#14161c', '#1c1f27', '#22d3b0', '#ff7a59'] },
};
const LIGHT_COLORS = [['#f2774a', '#ffe4d8'], ['#4f8cff', '#dfe9ff'], ['#a855f7', '#f0e2ff'], ['#14a88f', '#d5f3ed'], ['#e8a010', '#fff1d1'], ['#e8507a', '#fde0e8']];
const NEON_COLORS = ['#ff7a59', '#4f8cff', '#c06bff', '#22d3b0', '#ffc23d', '#ff5c8a'];
ui.theme = THEMES[localStorage.getItem('todo-ui-theme')] ? localStorage.getItem('todo-ui-theme') : 'karten';
function listColor(l) {
  const i = Math.max(0, state.lists.indexOf(l));
  if (ui.theme === 'dunkel') { const c = NEON_COLORS[i % NEON_COLORS.length]; return [c, c + '2e']; }
  return LIGHT_COLORS[i % LIGHT_COLORS.length];
}
function applyTheme() {
  document.body.dataset.theme = ui.theme;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = THEMES[ui.theme].meta;
}
function ringSvg(p, size = 44, w = 5) {
  const r = (size - w) / 2, C = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle class="rt" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${w}"/>${p > 0 ? `<circle class="rv" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(C * p / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` : ''}</svg>`;
}
function themeSheet() {
  openSheet(`<h3>Stil</h3><p class="sheet-text">Gilt für Startseite, Listen und Menüs; wird auf diesem Gerät gemerkt.</p>
    ${Object.entries(THEMES).map(([id, t]) => `<button class="opt theme-opt ${id === ui.theme ? 'sel' : ''}" data-theme-id="${id}">
      <span class="sw">${t.sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>
      <span class="tt"><b>${t.name}${id === 'karten' ? ' (Standard)' : ''}</b><small>${t.desc}</small></span>${id === ui.theme ? '<span class="ok">✓</span>' : ''}</button>`).join('')}`, sh => {
    sh.querySelectorAll('[data-theme-id]').forEach(b => b.onclick = () => {
      ui.theme = b.dataset.themeId; localStorage.setItem('todo-ui-theme', ui.theme);
      applyTheme(); render(); themeSheet();
    });
  });
}

function renderNav() {
  const tot = { open: 0, done: 0 };
  $('#list-nav').innerHTML = state.lists.map(l => {
    const its = itemsOf(l.id), open = its.filter(i => !i.done), n = open.length, d = its.length - n;
    tot.open += n; tot.done += d;
    const p = its.length ? Math.round(d / its.length * 100) : 0;
    const [c, cs] = listColor(l);
    const meta = !its.length ? 'noch leer' : ui.theme === 'dunkel' ? `${p} % erledigt` : `${d} von ${its.length} erledigt`;
    const chips = open.sort((a, b) => (b.star - a.star) || (a.created - b.created)).slice(0, 3).map(i => `<span class="chip">${esc(i.title)}</span>`).join('') + (n > 3 ? `<span class="chip more">+${n - 3}</span>` : '');
    return `<li class="${l.id === ui.list && ui.view === 'list' ? 'active' : ''}" style="--lc:${c};--lcs:${cs}"><button data-list="${l.id}">
      <span class="emoji">${esc(l.emoji || '📝')}</span>
      <span class="info"><span class="name">${esc(l.name)}</span><span class="meta">${meta}</span></span>
      <span class="count">${n ? n + ' offen' : its.length ? '✓ fertig' : 'leer'}</span>
      <span class="ring">${ringSvg(p)}<b>${n || '✓'}</b></span>
      <span class="bar"><i style="width:${p}%"></i></span>
      <span class="chips">${chips || '<span class="none">Nichts offen</span>'}</span></button></li>`;
  }).join('');
  const L = state.lists.length;
  $('#home-sum').textContent = ui.theme === 'dunkel' ? `${tot.open} offen · ${L} Listen` : `${tot.open} Punkte offen in ${L} ${L === 1 ? 'Liste' : 'Listen'}`;
  $('#home-date').textContent = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#home-stats').innerHTML = `<span><b>${tot.open}</b>offen</span><span><b>${tot.done}</b>erledigt</span><span><b>${L}</b>${L === 1 ? 'Liste' : 'Listen'}</span>`;
}

/* ---------- Mengen bei Rezepten (wie in der Kochbuch-App, Anweisung Benutzer 23.12.2026) ----------
   Unterpunkte behalten den Text des Rezepts; angezeigt wird die Menge × Faktor (it.fak).
   it.portionen = Portionen des Rezepts (aus Kochbuch-Katalog oder Einkaufsauftrag), Anzeige Portionen = portionen × fak. */
const Z_UNITS = ['kg', 'g', 'mg', 'Liter', 'l', 'ml', 'cl', 'dl', 'EL', 'TL', 'Prise', 'Prisen', 'Msp.', 'Msp', 'Stk', 'Stk.', 'Stück', 'Zehe', 'Zehen', 'Dose', 'Dosen', 'Glas', 'Bund', 'Pck.', 'Pkt.', 'Päckchen', 'Scheibe', 'Scheiben', 'Becher', 'Blatt', 'Zweig', 'Zweige', 'Stange', 'Stangen', 'Körner', 'Kopf', 'Knolle', 'Kugel', 'Würfel', 'Tasse', 'Tassen', 'Schälchen', 'Beutel', 'Paket', 'Rolle', 'Handvoll', 'Stiel', 'Stängel', 'Flasche', 'Flaschen', 'Spritzer', 'Schuss', 'Paar', 'Tropfen'];
const Z_RE = new RegExp('^(\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?|[½¼¾])\\s*(?:x\\s+)?(?:(' + Z_UNITS.map(u => u.replace('.', '\\.')).join('|') + ')(?=\\s|$))?\\s*(.*)$');
function parseZutat(t) {
  const m = String(t).trim().match(Z_RE); if (!m) return null;
  let n = m[1];
  n = n === '½' ? 0.5 : n === '¼' ? 0.25 : n === '¾' ? 0.75 : n.includes('/') ? (([x, y]) => x / y)(n.split('/').map(Number)) : parseFloat(n.replace(',', '.'));
  if (!(n > 0) || /^\s*[-–]\s*\d/.test(m[3])) return null; // „1-2 EL“: keine feste Menge
  return { menge: n, einheit: m[2] || '', zutat: m[3] };
}
function zSchritt(i) {
  const e = i.einheit, b = i.menge, wein = /wein/i.test(i.zutat) && !/essig/i.test(i.zutat);
  if (e === 'kg') return b >= 0.5 ? 0.2 : 0.1;
  if (e === 'g') return b >= 1000 ? 100 : b >= 250 ? 50 : b >= 50 ? 10 : 5;
  if (e === 'Liter' || e === 'l') return wein ? 0.1 : b >= 0.75 ? 0.2 : 0.1;
  if (e === 'ml') return wein ? 100 : b >= 750 ? 200 : b >= 300 ? 100 : b >= 100 ? 50 : 10;
  if (e === 'cl') return wein ? 10 : 1;
  if (e === 'EL' || e === 'TL') return 0.5;
  if (e === '' || e === 'Stück' || e === 'Stk' || e === 'Stk.') return 1;
  return Number.isInteger(b) ? 1 : 0.5;
}
function zMenge(m, e) {
  const r = ['g', 'ml'].includes(e) ? Math.round(m) : m < 1 ? Math.round(m * 100) / 100 : Math.round(m * 10) / 10;
  return String(r || (m > 0 ? (['g', 'ml'].includes(e) ? 1 : 0.01) : 0)).replace('.', ',');
}
const portText = p => String(Math.round(p * 10) / 10).replace('.', ',');
const isRecipe = it => it.subs.length > 0 && itemCat(it).startsWith('lm/rezepte');
const fakOf = it => it.fak > 0 ? it.fak : 1;
/* angezeigter Text eines Unterpunkts: bei Faktor 1 unverändert, sonst mit umgerechneter Menge */
function subText(it, s) {
  const f = fakOf(it); if (Math.abs(f - 1) < 1e-9 || !isRecipe(it)) return s.title;
  const z = parseZutat(s.title); if (!z) return s.title;
  return [zMenge(z.menge * f, z.einheit), z.einheit, z.zutat].filter(Boolean).join(' ');
}
function setFak(it, f) { snapshot(); it.fak = Math.round(f * 10000) / 10000; if (Math.abs(it.fak - 1) < 1e-9) delete it.fak; save(); renderList(); }
/* Portionsknöpfe springen auf die nächste ganze Portion (ohne bekannte Portionen: ganze Vielfache) */
function stepPortions(id, d) {
  const it = itemById(id); if (!it) return;
  const P = it.portionen > 0 ? it.portionen : 1, port = P * fakOf(it);
  const n = d > 0 ? Math.floor(port + 1e-6) + 1 : Math.ceil(port - 1e-6) - 1;
  if (n >= 1) setFak(it, n / P);
}
/* Mengenknöpfe je Zutat: neue Menge aufs Raster der Schrittweite, alles andere zieht mit */
function stepZutat(id, sid, d) {
  const it = itemById(id); if (!it) return;
  const s = it.subs.find(x => x.id === sid), z = s && parseZutat(s.title); if (!z) return;
  const st = zSchritt(z), jetzt = z.menge * fakOf(it);
  const neu = Math.round((d > 0 ? Math.floor(jetzt / st + 1e-6) + 1 : Math.ceil(jetzt / st - 1e-6) - 1) * st * 1000) / 1000;
  if (neu < st - 1e-9) return;
  setFak(it, neu / z.menge);
}

/* Reihenfolge der Zutaten bei Rezepten (Anweisung Benutzer 23.12.2026): Fisch/Fleisch, Öl/Butter, Wein/Bier, Brühe,
   Gemüse/Pilze/Nüsse, Soßen, Gewürze, Sonstiges; innerhalb der Gruppe bleibt die Rezeptreihenfolge. Nur Anzeige. */
const Z_GRUPPEN = [
  [5, /fleischtomate|essiggurke|gewürzgurke|walnüss|hülsenfrücht|zuckerschote|petersilienwurzel|pfefferschote|sauerkraut/],
  [8, /lebkuchen|printen|spekulatius|mit kräutern|frischkäse|quark|schmelzkäse|kakaopulver|puddingpulver|backpulver|vanilleeis|sirup|zucker|(?<!zitronen|limetten|braten)saft|limonade|konfitüre|apfelkraut|kartoffelmehl|kartoffelstärke|kokosmilch|kaffee|mineralwasser|salatcreme|teig|salzwasser|maultasche/],
  [1, /^fett\b/],
  [2, /bourbon|madeira|marsala|noilly|\bsake\b|mirin|himbeergeist|weizenbier|cassis|angostura/],
  [6, /balsamico|maggi|flüssigwürze|ajvar|ketjap/],
  [7, /gewürz|senfkörner|beifuß|bouquet garni/],
  [3, /brühe|bruehe|fond\b|bouillon|brühwürfel|suppenwürfel|bratensaft/],
  [1, /butterschmalz|schmalz|margarine|ghee|kokosfett|bratfett|^butter|kräuterbutter|(?<!butter)butter(?!milch|keks)|öl$|oel$|^öl\b/],
  [2, /(?<!essig|sch)wein(?!essig|stein|traube|blatt)|\bbier\b|weißbier|pils|rum\b|wodka|vodka|\bgin\b|cognac|brandy|likör|likoer|sekt|prosecco|sherry|portwein|cachaça|cachaca|whisk|tequila|campari|wermut|vermouth|martini|aperol|schnaps|amaretto|baileys|weinbrand|calvados|grappa|ouzo|limoncello|cointreau|triple sec|curaçao|curacao|pfirsichlikör|kirschwasser/],
  [6, /sauce|soße|sosse|ketchup|(?<!hül)senf|mayo|essig|tomatenmark|pesto|tabasco|worcester|sambal|currypaste|sriracha|hoisin|teriyaki|dressing|barbecue|bbq/],
  [0, /fleisch|hackfleisch|sojahack|^hack|(?<!parmesan)rind|schwein|kalb|lamm|hähnchen|haehnchen|huhn|hühner|pute|puten|\bente|gans|speck|schinken|wurst|würstchen|salami|chorizo|bacon|steak|schnitzel|roulade|keule|braten|filet|lachs|thunfisch|fisch|garnele|shrimp|krabbe|muschel|scampi|tintenfisch|kabeljau|forelle|hering|sardelle|reh|hirsch|wild|kassler|kasseler|leber|gyros|geschnetzelt|kotelett|nacken|bauchfleisch|brust|schenkel|flügel|ossobuco|sucuk|pancetta|lardo|\bmett|gänsebrust|gänsebrüste|guanciale|roastbeef|spanferkel|tafelspitz|tatar|würste|räucherbauch|knochen/],
  [7, /salz|pfeffer(?!minz)|pulver|paprika edel|edelsüß|rosenscharf|curry|kreuzkümmel|kümmel|zimt|muskat|oregano|thymian|rosmarin|basilikum|petersilie|majoran|lorbeer|nelke|wacholder|chiliflocken|piment|anis|safran|kurkuma|kardamom|vanille|dill|schnittlauch|koriander|estragon|salbei|liebstöckel|bohnenkraut|kräuter|gewürz|fenchelsamen|senfkörner|minze/],
  [5, /zwiebel|knoblauch|karotte|möhre|moehre|paprika|tomate|kartoffel|sellerie|lauch|porree|zucchini|aubergine|pilz|champignon|nuss|nüsse|mandel|erdnuss|cashew|pinienkern|pistazie|spinat|kohl|brokkoli|erbse|bohne|mais|gurke|salat|chili|ingwer|schalotte|kürbis|rote bete|pastinake|linse|kichererbse|rucola|fenchel|spargel|okra|avocado|oliven|kapern|apfel|äpfel|birne|zitrone|limette|orange|banane|beere|ananas|mango|pflaume|rosine|kirsche|traube|pfirsich|aprikose|kiwi|melone|maracuja|grapefruit|mangold|radieschen|rettich|kresse|sprossen|bambus|pak choi|zuckerschote|frühlingszwiebel|meerrettich|dattel|feige|kokos|gemüse|suppengrün|wurzelwerk|gelbrübe|wirsing|marone|peperon|früchte|obst|sultanine|sonnenblumenkerne|sesam|algen/],
];
function zGruppe(t) {
  const z = parseZutat(t), n = ((z ? z.zutat : t) || '').toLowerCase().replace(/^\(|\)$/g, '').replace(/\s+\(.*$/, '').trim();
  for (const [g, re] of Z_GRUPPEN) if (re.test(n)) return g;
  return 8;
}
const sortZutaten = subs => subs.map((s, i) => [zGruppe(s.title), i, s]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);

function itemHtml(it) {
  const n = it.subs.length, d = it.subs.filter(s => s.done).length;
  const open = ui.expanded.has(it.id);
  const part = !it.done && d > 0;
  const rez = open && isRecipe(it) && it.subs.some(s => parseZutat(s.title));
  const PM = d => `<svg class="pm" viewBox="0 0 16 16" aria-hidden="true"><path d="${d > 0 ? 'M3 8h10M8 3v10' : 'M3 8h10'}"/></svg>`;
  const fk = fakOf(it), P = it.portionen > 0 ? it.portionen : 1, pe = it.portEinheit || 'Portionen';
  const changed = Math.abs(fk - 1) > 1e-6;
  /* „Mengen zurücksetzen“ wie in der Kochbuch-App: Kopfzeile rechts neben „Zutaten“, immer sichtbar, ohne Abweichung ausgegraut */
  const portRow = rez ? `<li class="zkopf"><b>Zutaten</b><button class="zurueckknopf" data-act="preset"${changed ? ` title="auf ${esc(it.portionen > 0 ? portText(it.portionen) + ' ' + pe : 'die Menge')} laut Rezept"` : ' disabled title="Mengen entsprechen dem Rezept"'}><span class="ic" aria-hidden="true">↺</span>Mengen zurücksetzen</button></li>
    <li class="portionen">${it.portionen > 0 ? `<span>Für <b>${portText(it.portionen * fk)}</b> ${esc(pe)}</span>` : `<span>Menge <b>×${portText(fk)}</b></span>`}
      <button class="pbtn" data-act="pminus" aria-label="weniger Portionen"${Math.ceil(P * fk - 1e-3) - 1 < 1 ? ' disabled' : ''}>${PM(-1)}</button><button class="pbtn" data-act="pplus" aria-label="mehr Portionen">${PM(1)}</button></li>` : '';
  const zMin = z => { const st = zSchritt(z), jetzt = z.menge * fk; return (Math.ceil(jetzt / st - 1e-6) - 1) * st < st - 1e-9; };
  const zk = s => { const z = rez && parseZutat(s.title); return z ? `<span class="zk"><button class="zkb" data-act="zminus" data-sub="${s.id}" aria-label="weniger ${esc(s.title)}"${zMin(z) ? ' disabled' : ''}>${PM(-1)}</button><button class="zkb" data-act="zplus" data-sub="${s.id}" aria-label="mehr ${esc(s.title)}">${PM(1)}</button></span>` : ''; };
  const subsHtml = open ? `<ul class="subs">${portRow}
      ${(rez ? sortZutaten(it.subs) : it.subs).map(s => `<li class="subitem ${s.done ? 'on' : ''}">
        <button class="check ${s.done ? 'on' : ''}" data-act="sub" data-sub="${s.id}" aria-label="Unterpunkt abhaken"><i></i></button>
        ${iconHtml(s.title, undefined, it.title)}<span class="st" data-act="sub" data-sub="${s.id}">${esc(rez ? subText(it, s) : s.title)}</span>${zk(s)}
        <button class="solo" data-act="solosub" data-sub="${s.id}" aria-label="„${esc(s.title)}“ einzeln in die Liste" title="Einzeln in die Liste (ohne Gruppe)">${SOLO}</button>
        <button class="del" data-act="delsub" data-sub="${s.id}" aria-label="Unterpunkt löschen">×</button></li>`).join('')}
      <li class="sub-add"><span>＋</span><input data-subadd="${it.id}" placeholder="Unterpunkt hinzufügen" list="known-sub" enterkeyhint="next"></li>
      ${n ? `<li class="sub-collapse"><button data-act="expand">▴ Einklappen</button></li>` : ''}
    </ul>` : '';
  return `<li class="item ${open ? 'open' : ''}" data-id="${it.id}">
    <div class="row">
      <button class="check ${it.done ? 'on' : ''} ${part ? 'part' : ''}" style="${part ? `--p:${Math.round(d / n * 100)}%` : ''}" data-act="toggle" aria-label="${it.done ? 'Als offen markieren' : 'Abhaken'}"><i></i></button>
      ${dishIcon(it.title, itemCat(it), it.subs)}<div class="label" data-act="expand"><div class="t">${esc(it.title)}</div>${n ? `<button class="subs-toggle" data-act="expand" aria-expanded="${open}"><span class="chev">${open ? '▾' : '▸'}</span> ${it.done ? `${n} Unterpunkte` : `${d} von ${n} erledigt`}${open ? '' : ' · ausklappen'}</button>` : ''}</div>
      <button class="star ${it.star ? 'on' : ''}" data-act="star" aria-label="Wichtig">${it.star ? '★' : '☆'}</button>
      <button class="more" data-act="menu" aria-label="Mehr">⋮</button>
    </div>${subsHtml}</li>`;
}

function renderList() {
  const l = listById(ui.list);
  if (!l) return;
  $('#list-title').textContent = `${l.emoji || ''} ${l.name}`.trim();
  const [lc, lcs] = listColor(l); $('#app').style.setProperty('--lc', lc); $('#app').style.setProperty('--lcs', lcs);
  const items = itemsOf(l.id);
  const open = items.filter(i => !i.done).sort((a, b) => (b.star - a.star) || (a.created - b.created));
  const done = items.filter(i => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  // Fokus im Unterpunkt-Feld über das Neuzeichnen retten
  const f = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.subadd;
  $('#open-items').innerHTML = open.map(itemHtml).join('');
  $('#done-toggle').hidden = !done.length;
  $('#done-toggle').classList.toggle('open', ui.showDone);
  $('#done-count').textContent = done.length;
  $('#done-items').hidden = !ui.showDone;
  $('#done-items').innerHTML = ui.showDone ? treeHtml(done.map(it => ({ cat: itemCat(it), html: itemHtml(it) })), '') : '';
  renderMenu(items);
  if (f) { const el = document.querySelector(`[data-subadd="${f}"]`); if (el) el.focus(); }
  renderNav();
  updateDatalist();
}


/* Rezepte (Punkte mit Zutaten in einer Rezept-Rubrik) zeigen das gezeichnete Bild ihrer Rubrik statt eines Produkt-Icons
   (sonst erschien z. B. „Kartoffelsuppe“ als Konservendose) */
const dishIcon = (title, cat, subs) => REZ_ICON[norm(title)]
  ? `<span class="ico png"><img src="icons/${REZ_ICON[norm(title)]}.webp" alt="" loading="lazy" decoding="async"></span>` : (subs && subs.length && cat && cat.startsWith('lm/rezepte') && CAT_PNG.has(cat))
  ? `<span class="ico png"><img src="icons/cat-${cat.replace(/\//g, '-')}.webp" alt="" loading="lazy" decoding="async"></span>` : iconHtml(title, cat);
/* Katalog („Menü“): alle bekannten Punkte (ohne Zutaten) in allen Rubriken.
   Filter nach Liste: nur Punkte, die in dieser Liste schon vorkamen oder gerade stehen (offen oder erledigt). */
function listsOfKey() {
  const m = {};
  state.items.forEach(i => { const k = norm(i.title); (m[k] = m[k] || new Set()).add(i.listId); });
  Object.entries(state.known).forEach(([k, v]) => (v.lists || []).forEach(l => (m[k] = m[k] || new Set()).add(l)));
  return m;
}
function catalog(filterList) {
  const lk = filterList ? listsOfKey() : null;
  return Object.entries(state.known)
    .filter(([k, v]) => !v.sub && (!lk || (lk[k] && lk[k].has(filterList))))
    .map(([k, v]) => ({ key: k, k: v }))
    .sort((a, b) => a.k.title.localeCompare(b.k.title, 'de'));
}
function knownHtml(e, here) {
  const n = (e.k.subs || []).length;
  if (ui.favEdit) return `<li class="item known pick ${e.k.fav ? 'fav' : ''}" data-k="${esc(e.key)}"><div class="row">
    <button class="favbtn" data-act="fav" aria-pressed="${!!e.k.fav}" aria-label="Favorit">${e.k.fav ? '♥' : '♡'}</button>
    ${dishIcon(e.k.title, knownCat(e.k), e.k.subs)}<div class="label" data-act="fav"><div class="t">${esc(e.k.title)}</div></div></div></li>`;
  const st = here ? (here.done ? 'erledigt in dieser Liste' : 'steht offen in dieser Liste') : '';
  const meta = [n ? `${n} Unterpunkte` : '', st].filter(Boolean).join(' · ');
  return `<li class="item known ${here && !here.done ? 'here' : ''}" data-k="${esc(e.key)}"><div class="row">
    <button class="check add ${here && !here.done ? 'on' : ''}" data-act="adopt" aria-label="In diese Liste übernehmen" title="In diese Liste übernehmen"><i></i></button>
    ${dishIcon(e.k.title, knownCat(e.k), e.k.subs)}<div class="label" data-act="adopt"><div class="t">${esc(e.k.title)}${e.k.fav && !ui.menuFav ? ' <span class="favmark" title="Favorit">♥</span>' : ''}</div>${meta ? `<div class="meta">${meta}</div>` : ''}</div>
    <button class="more" data-act="kmenu" aria-label="Mehr">⋮</button></div></li>`;
}
/* Kachel: großes Icon, darunter die Bezeichnung; Antippen übernimmt, ⋮ öffnet das Menü */
function knownTile(e, here) {
  const n = (e.k.subs || []).length;
  const st = here ? (here.done ? 'erledigt' : 'offen') : '';
  const tip = [e.k.title, n ? `${n} Unterpunkte` : '', here ? (here.done ? 'in dieser Liste erledigt' : 'steht offen in dieser Liste') : ''].filter(Boolean).join(' · ');
  if (ui.favEdit) return `<li class="tile known pick ${e.k.fav ? 'fav' : ''}" data-k="${esc(e.key)}">
    <button class="tile-main" data-act="fav" aria-pressed="${!!e.k.fav}" aria-label="${esc(e.k.title)} – Favorit ${e.k.fav ? 'entfernen' : 'setzen'}">
      ${dishIcon(e.k.title, knownCat(e.k), e.k.subs)}<span class="tl">${esc(e.k.title)}</span><span class="favbadge" aria-hidden="true">${e.k.fav ? '♥' : '♡'}</span></button></li>`;
  return `<li class="tile known ${st ? 'st-' + st : ''}" data-k="${esc(e.key)}">
    <button class="tile-main" data-act="adopt" title="${esc(tip)}" aria-label="${esc(tip)} – in diese Liste übernehmen">
      ${dishIcon(e.k.title, knownCat(e.k), e.k.subs)}<span class="tl">${esc(e.k.title)}</span>
      ${st === 'offen' ? '<span class="badge on" aria-hidden="true">✓</span>' : st === 'erledigt' ? '<span class="badge" aria-hidden="true">↺</span>' : ''}${n ? `<span class="nsub">${n}</span>` : ''}${e.k.fav && !ui.menuFav ? '<span class="favmark" aria-hidden="true">♥</span>' : ''}
    </button>
    <button class="tile-more" data-act="kmenu" aria-label="Mehr zu ${esc(e.k.title)}">⋮</button></li>`;
}
function renderMenu(items) {
  if (ui.menuList && !listById(ui.menuList)) ui.menuList = '';
  const all = catalog('');
  const nFav = all.filter(e => e.k.fav).length, favOnly = ui.menuFav && !ui.favEdit;
  let entries = ui.menuList ? catalog(ui.menuList) : all;
  if (favOnly) entries = entries.filter(e => e.k.fav);
  const tg = $('#menu-toggle'), sel = $('#menu-filter');
  tg.hidden = !all.length;
  tg.classList.toggle('open', ui.showMenu);
  $('#menu-count').textContent = entries.length + (ui.menuList || favOnly ? ` von ${all.length}` : '');
  sel.hidden = tg.hidden || !ui.showMenu;
  sel.innerHTML = `<option value="">Alle Listen</option>` + state.lists.map(l => `<option value="${l.id}" ${l.id === ui.menuList ? 'selected' : ''}>${esc((l.emoji ? l.emoji + ' ' : '') + l.name)}</option>`).join('');
  sel.classList.toggle('on', !!ui.menuList);
  const here = {}; items.forEach(i => { const k = norm(i.title); if (!here[k] || !i.done) here[k] = i; });
  $('#menu-items').hidden = !ui.showMenu;
  const vt = $('#menu-view'); vt.hidden = sel.hidden; vt.textContent = ui.menuTiles ? '☰' : '▦'; vt.title = ui.menuTiles ? 'Als Liste anzeigen' : 'Als Kacheln anzeigen';
  const fb = $('#menu-fav'); fb.hidden = sel.hidden; fb.classList.toggle('on', ui.menuFav); fb.textContent = ui.menuFav ? '♥' : '♡';
  fb.title = ui.menuFav ? 'Alle Einträge zeigen' : 'Nur Favoriten zeigen'; fb.setAttribute('aria-pressed', ui.menuFav);
  $('#menu-items').classList.toggle('tiled', ui.menuTiles);
  $('#menu-items').classList.toggle('picking', ui.favEdit);
  const cell = ui.menuTiles ? knownTile : knownHtml;
  const nUsed = all.filter(e => e.k.count > 0).length;
  const bar = ui.favEdit
    ? `<li class="fav-bar edit"><div class="fb-t"><b>♥ Favoriten wählen</b><span>Antippen markiert oder entfernt · ${nFav} gewählt</span></div>
       <div class="fb-a"><button type="button" data-fav="used" title="Alles, was schon einmal in einer Liste stand">＋ Alle benutzten (${nUsed})</button>${nFav ? '<button type="button" data-fav="none">Keine</button>' : ''}<button type="button" class="primary" data-fav="done">Fertig</button></div></li>`
    : ui.menuFav ? `<li class="fav-bar"><div class="fb-t"><b>♥ Nur Favoriten</b><span>${nFav ? `${nFav} Favoriten · übrige Einträge und leere Rubriken ausgeblendet` : 'Noch keine Favoriten festgelegt'}</span></div>
       <div class="fb-a"><button type="button" class="${nFav ? '' : 'primary'}" data-fav="edit">✎ Auswahl</button></div></li>` : '';
  const empty = favOnly ? (nFav ? '<li class="hint menu-empty">Keine Favoriten in dieser Liste.</li>' : '') : '<li class="hint menu-empty">In dieser Liste kam noch nichts vor.</li>';
  $('#menu-items').innerHTML = ui.showMenu ? bar + (treeHtml(entries.flatMap(e => { const html = cell(e, here[e.key]), c = knownCat(e.k); return [c, ...(e.k.cats2 || []).filter(x => x !== c && CAT_BY_ID[x])].map(cat => ({ cat, html })); }), 'm:', ui.menuTiles) || empty) : '';
}

/* Rubriken als aufklappbare Gruppen (Untergruppen ebenso); prefix trennt den Auf-/Zu-Zustand von Erledigt und Katalog */
function treeHtml(entries, prefix, tiles) {
  const by = {};
  entries.forEach(e => (by[e.cat] = by[e.cat] || []).push(e.html));
  const count = c => (by[c.id] || []).length + (c.children || []).reduce((s, x) => s + count(x), 0);
  const group = (c, level) => {
    const n = count(c); if (!n) return '';
    const id = prefix + c.id, open = ui.catOpen.has(id);
    const own = (by[c.id] || []).join('');
    const inner = open ? (c.children || []).map(x => group(x, level + 1)).join('') + (tiles && own ? `<li class="tilewrap"><ul class="tiles">${own}</ul></li>` : own) : '';
    return `<li class="grp lvl${level} ${open ? 'open' : ''}"><button class="grp-head" data-cat="${id}" aria-expanded="${open}">
      <span class="chev">${open ? '▾' : '▸'}</span>${catIcon(c)}<span class="gn">${esc(c.name)}</span><span class="gc">${n}</span></button>
      ${open ? `<ul class="grp-body">${inner}</ul>` : ''}</li>`;
  };
  return CATS.map(c => group(c, 1)).join('');
}
function catPicker(it, known) {
  const title = it ? it.title : known.title;
  const cur = it ? itemCat(it) : knownCat(known);
  const opt = (c, lvl) => `<button class="opt cat-opt ${c.id === cur ? 'sel' : ''}" style="padding-left:${20 + (lvl - 1) * 22}px" data-setcat="${c.id}">${catIcon(c, 'ci') || '·'} ${esc(c.name)}${c.id === cur ? ' ✓' : ''}</button>` + (c.children || []).map(x => opt(x, lvl + 1)).join('');
  openSheet(`<h3>Rubrik für „${esc(title)}“</h3>${CATS.map(c => opt(c, 1)).join('')}`, sh => {
    sh.querySelectorAll('[data-setcat]').forEach(b => b.onclick = () => {
      snapshot();
      const cat = b.dataset.setcat;
      if (it) { it.cat = cat; it.catSet = true; }
      const k = known || state.known[norm(title)]; if (k) { k.cat = cat; k.catSet = true; } // gilt auch beim nächsten Eintragen; von Hand gewählt bleibt auch bei neuer Kochbuch-Struktur
      save(); closeSheet(); render();
      toast(`„${title}“ → ${catName(cat)}`);
    });
  });
}
/* Weitere Rubriken: Der Katalogeintrag erscheint zusätzlich dort (z. B. Feuchte Tücher bei Drogerie und bei Camping) */
function cats2Picker(key) {
  const k = state.known[key]; if (!k) return;
  const main = knownCat(k);
  const opt = (c, lvl) => { const on = (k.cats2 || []).includes(c.id), isMain = c.id === main;
    return `<button class="opt cat-opt ${on || isMain ? 'sel' : ''}" style="padding-left:${20 + (lvl - 1) * 22}px" data-c2="${c.id}" ${isMain ? 'disabled' : ''}>${catIcon(c, 'ci') || '·'} ${esc(c.name)}${isMain ? ' (Hauptrubrik)' : on ? ' ✓' : ''}</button>` + (c.children || []).map(x => opt(x, lvl + 1)).join(''); };
  openSheet(`<h3>„${esc(k.title)}“ auch zeigen unter</h3><p class="hint">Antippen fügt eine Rubrik hinzu oder entfernt sie. Der Eintrag bleibt derselbe.</p>${CATS.map(c => opt(c, 1)).join('')}`, sh => {
    sh.querySelectorAll('[data-c2]').forEach(b => b.onclick = () => {
      snapshot();
      const id = b.dataset.c2, s = new Set(k.cats2 || []);
      if (s.has(id)) s.delete(id); else s.add(id);
      if (s.size) k.cats2 = [...s]; else delete k.cats2;
      save(); render(); cats2Picker(key);
    });
  });
}
function adoptKnown(key) {
  const k = state.known[key]; if (!k) return;
  const same = itemsOf(ui.list).filter(i => norm(i.title) === key);
  const open = same.find(i => !i.done);
  if (open) { scrollToItem(open.id); toast(`„${k.title}“ steht schon offen in der Liste`); return; }
  if (same.length) return reopenItem(same[0]);
  addItem(k.title, k.subs && k.subs.length ? k.subs : null, k.portionen, k.portEinheit);
  toast(`„${k.title}“ in die Liste übernommen`, true);
}
/* Einzelner Unterpunkt als eigener Eintrag (ohne Gruppe) in die aktive Liste */
const SOLO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V4M4 8l4-4 4 4M3 2h10"/></svg>';
function adoptSolo(title) {
  title = (title || '').trim(); if (!title || !ui.list) return;
  const same = itemsOf(ui.list).filter(i => norm(i.title) === norm(title));
  const open = same.find(i => !i.done);
  if (open) { scrollToItem(open.id); toast(`„${title}“ steht schon offen in der Liste`); return; }
  if (same.length) return reopenItem(same[0]);
  addItem(title, null);
  toast(`„${title}“ einzeln in „${listById(ui.list).name}“ übernommen`, true);
}
function knownMenu(key) {
  const k = state.known[key]; if (!k) return;
  const where = state.items.filter(i => norm(i.title) === key).map(i => listById(i.listId)).filter(Boolean);
  openSheet(`<h3>${esc(k.title)}</h3>
    <p class="hint">Aus dem Katalog bekannter Punkte · ${k.count ? k.count + '× verwendet' : 'noch nicht verwendet'}${where.length ? ' · steht in ' + [...new Set(where.map(l => l.name))].map(esc).join(', ') : ''}</p>
    <button class="opt" data-a="adopt">＋ In diese Liste übernehmen</button>
    ${(k.subs || []).length ? `<p class="hint solo-h">Unterpunkte einzeln in diese Liste (ohne Gruppe):</p>${k.subs.map((s, i) => `<button class="opt solo-opt" data-solo="${i}">${iconHtml(s, undefined, k.title)}<span class="solo-t">${esc(s)}</span><span class="solo-plus" aria-hidden="true">＋</span></button>`).join('')}` : ''}
    <button class="opt" data-a="cat">🗂️ Rubrik: ${esc(catName(knownCat(k)))}</button>
    <button class="opt" data-a="cats2">🗂️ Auch zeigen unter: ${(k.cats2 || []).filter(x => CAT_BY_ID[x]).length ? (k.cats2 || []).filter(x => CAT_BY_ID[x]).map(x => esc(catName(x))).join(', ') : 'keiner weiteren Rubrik'}</button>
    <button class="opt" data-a="fav">${k.fav ? '♡ Kein Favorit mehr' : '♥ Als Favorit markieren'}</button>
    <button class="opt danger" data-a="forget">🗑️ Aus dem Katalog entfernen</button>`, sh => {
    sh.querySelector('[data-a=adopt]').onclick = () => { closeSheet(); adoptKnown(key); };
    sh.querySelectorAll('[data-solo]').forEach(b => b.onclick = () => { adoptSolo(k.subs[+b.dataset.solo]); b.classList.add('on'); });
    sh.querySelector('[data-a=cat]').onclick = () => catPicker(null, k);
    sh.querySelector('[data-a=cats2]').onclick = () => cats2Picker(key);
    sh.querySelector('[data-a=fav]').onclick = () => { closeSheet(); toggleFav(key); };
    sh.querySelector('[data-a=forget]').onclick = () => {
      closeSheet(); snapshot(); delete state.known[key]; save(); render();
      toast(`„${k.title}“ aus dem Katalog entfernt`, true);
    };
  });
}

/* Favoriten: Markierung am Katalogeintrag (wird mit abgeglichen) */
function toggleFav(key) {
  const k = state.known[key]; if (!k) return;
  if (k.fav) delete k.fav; else k.fav = true;
  save(); renderList();
  if (!ui.favEdit) toast(k.fav ? `„${k.title}“ ist jetzt Favorit` : `„${k.title}“ ist kein Favorit mehr`);
}
function favAction(a) {
  const all = Object.values(state.known).filter(k => !k.sub);
  if (a === 'edit') { ui.favEdit = true; }
  else if (a === 'done') { ui.favEdit = false; ui.menuFav = true; localStorage.setItem('todo-ui-menufav', '1'); }
  else if (a === 'used') { snapshot(); all.forEach(k => { if (k.count > 0) k.fav = true; }); save(); }
  else if (a === 'none') { if (!confirm('Alle Favoriten entfernen?')) return; snapshot(); all.forEach(k => delete k.fav); save(); }
  renderList();
}

function scrollToItem(id) {
  requestAnimationFrame(() => {
    const el = document.querySelector(`.item[data-id="${id}"]`);
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

function updateDatalist() {
  let dl = $('#known-sub');
  if (!dl) { dl = document.createElement('datalist'); dl.id = 'known-sub'; document.body.appendChild(dl); }
  const top = Object.values(state.known).sort((a, b) => b.count - a.count).slice(0, 300);
  dl.innerHTML = top.map(k => `<option value="${esc(k.title)}">`).join('');
}

/* ---------- Suche und Vorschläge ---------- */
function score(k, q) {
  const t = norm(k.title);
  const i = t.indexOf(q);
  if (i < 0) return -1;
  return (i === 0 ? 1000 : t.split(' ').some(w => w.startsWith(q)) ? 500 : 0) + Math.min(k.count, 50) * 5 + k.last / 1e12;
}
function hl(text, q) {
  const i = norm(text).indexOf(q);
  if (!q || i < 0) return esc(text);
  return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
}
function searchKnown(q, limit) {
  q = norm(q);
  if (!q) return [];
  return Object.entries(state.known)
    .map(([key, k]) => ({ key, k, s: score(k, q) }))
    .filter(x => x.s >= 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit || 50);
}

function computeSuggestions(text) {
  const q = norm(text);
  if (!q) return [];
  const items = itemsOf(ui.list);
  const openKeys = new Set(items.filter(i => !i.done).map(i => norm(i.title)));
  const out = [];
  // 1. erledigte Punkte dieser Liste: wieder aufnehmen
  const doneHits = items.filter(i => i.done && norm(i.title).includes(q))
    .sort((a, b) => (norm(b.title).startsWith(q) - norm(a.title).startsWith(q)) || (b.doneAt - a.doneAt));
  const seen = new Set();
  doneHits.slice(0, 5).forEach(i => { const k = norm(i.title); if (!seen.has(k)) { seen.add(k); out.push({ type: 'reopen', item: i }); } });
  // 2. bekannte Punkte: übernehmen
  searchKnown(q, 20).forEach(({ key, k }) => {
    if (seen.has(key) || openKeys.has(key)) return;
    seen.add(key);
    out.push({ type: 'known', key, k });
  });
  // 3. bereits offen auf der Liste
  const dup = items.find(i => !i.done && norm(i.title) === q);
  if (dup) out.unshift({ type: 'dup', item: dup });
  return out.slice(0, 8);
}

function renderSuggest() {
  const box = $('#suggest'), text = $('#add-input').value;
  const q = norm(text);
  ui.suggestions = computeSuggestions(text);
  if (!ui.suggestions.length) { box.hidden = true; return; }
  box.innerHTML = '<h4>Vorschläge</h4>' + ui.suggestions.map((s, i) => {
    const cls = `sg ${i === ui.sel ? 'sel' : ''}`;
    if (s.type === 'dup') return `<button type="button" class="${cls}" data-sg="${i}"><span class="t">${hl(s.item.title, q)}<small>steht schon offen auf dieser Liste</small></span><span class="tag">anzeigen</span></button>`;
    if (s.type === 'reopen') {
      const n = s.item.subs.length;
      return `<button type="button" class="${cls}" data-sg="${i}"><span class="t">${hl(s.item.title, q)}<small>erledigt${n ? ` · ${n} Unterpunkte` : ''}</small></span><span class="tag">wieder aufnehmen</span></button>`;
    }
    const subs = s.k.subs && s.k.subs.length ? s.k.subs : null;
    return `<button type="button" class="${cls}" data-sg="${i}"><span class="t">${hl(s.k.title, q)}<small>${subs ? subs.length + ' Unterpunkte: ' + esc(subs.join(', ')) : (s.k.count ? s.k.count + '× verwendet' : 'aus dem Katalog · ' + esc(catName(knownCat(s.k))))}</small></span><span class="tag">übernehmen</span></button>`;
  }).join('');
  box.hidden = false;
}

function applySuggestion(i) {
  const s = ui.suggestions[i]; if (!s) return;
  clearAdd();
  if (s.type === 'dup') { ui.expanded.add(s.item.id); renderList(); scrollToItem(s.item.id); return; }
  if (s.type === 'reopen') return reopenItem(s.item);
  addItem(s.k.title, s.k.subs && !s.k.sub ? s.k.subs : null);
}
function clearAdd() {
  $('#add-input').value = '';
  ui.sel = -1; ui.suggestions = [];
  $('#suggest').hidden = true;
}
function submitAdd() {
  const text = $('#add-input').value.trim();
  if (ui.sel >= 0 && ui.suggestions[ui.sel]) return applySuggestion(ui.sel);
  if (!text) return;
  const q = norm(text);
  const items = itemsOf(ui.list);
  const doneSame = items.find(i => i.done && norm(i.title) === q);
  clearAdd();
  if (doneSame) return reopenItem(doneSame); // statt Doppelung: erledigten Punkt zurückholen
  const k = state.known[q];
  addItem(text, k && k.subs && !k.sub ? k.subs : null);
}

function renderSearch() {
  const raw = $('#global-search').value, q = norm(raw);
  const res = searchKnown(q, 100);
  const l = listById(ui.list);
  $('#search-hint').textContent = !q ? 'Suchbegriff eingeben.' : res.length ? `${res.length} bekannte Punkte${l ? ` · „Hinzufügen“ fügt zu „${l.name}“ hinzu` : ''}` : 'Keine bekannten Punkte gefunden.';
  $('#search-results').innerHTML = res.map(({ key, k }) => {
    const where = [...new Set(state.items.filter(i => norm(i.title) === key).map(i => (listById(i.listId) || {}).name).filter(Boolean))];
    const info = [k.count ? `${k.count}× verwendet` : 'aus dem Katalog', k.subs && k.subs.length ? `${k.subs.length} Unterpunkte` : '', k.sub ? 'als Unterpunkt' : '', where.length ? 'in ' + where.join(', ') : ''].filter(Boolean).join(' · ');
    return `<li><span class="t">${hl(k.title, q)}<small>${esc(info)}</small></span>
      ${l ? `<button data-add="${esc(key)}">Hinzufügen</button>` : ''}<button class="forget" data-forget="${esc(key)}" title="Aus bekannten Punkten entfernen">✕</button></li>`;
  }).join('');
}

/* ---------- Bottom-Sheet ---------- */
function openSheet(html, onReady) {
  $('#sheet').innerHTML = html;
  $('#sheet').hidden = false; $('#sheet-backdrop').hidden = false;
  if (onReady) onReady($('#sheet'));
}
function closeSheet() { $('#sheet').hidden = true; $('#sheet-backdrop').hidden = true; $('#sheet').innerHTML = ''; }

function listEditor(list) {
  let emoji = list ? list.emoji : EMOJIS[0];
  openSheet(`<h3>${list ? 'Liste bearbeiten' : 'Neue Liste'}</h3>
    <div class="field"><input id="sh-name" placeholder="Name der Liste" value="${list ? esc(list.name) : ''}" maxlength="60"></div>
    <div class="emojis">${EMOJIS.map(e => `<button type="button" data-emoji="${e}" class="${e === emoji ? 'sel' : ''}">${e}</button>`).join('')}</div>
    <div class="actions"><button data-close>Abbrechen</button><button class="primary" id="sh-ok">${list ? 'Speichern' : 'Anlegen'}</button></div>`, sh => {
    const name = sh.querySelector('#sh-name');
    setTimeout(() => name.focus(), 50);
    sh.querySelectorAll('[data-emoji]').forEach(b => b.onclick = () => {
      emoji = b.dataset.emoji;
      sh.querySelectorAll('[data-emoji]').forEach(x => x.classList.toggle('sel', x === b));
    });
    const ok = () => {
      const n = name.value.trim(); if (!n) { name.focus(); return; }
      snapshot();
      if (list) { list.name = n; list.emoji = emoji; }
      else { const l = { id: uid(), name: n, emoji, created: Date.now() }; state.lists.push(l); ui.list = l.id; ui.view = 'list'; ui.showDone = false; }
      save(); closeSheet(); render();
    };
    sh.querySelector('#sh-ok').onclick = ok;
    name.onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}

function listMenu() {
  const l = listById(ui.list); if (!l) return;
  const done = itemsOf(l.id).filter(i => i.done).length;
  openSheet(`<h3>${esc(l.emoji || '')} ${esc(l.name)}</h3>
    <button class="opt" data-a="edit">✏️ Umbenennen / Symbol</button>
    <button class="opt" data-a="cleardone" ${done ? '' : 'disabled'}>🧹 Erledigte entfernen (${done})</button>
    <button class="opt danger" data-a="del">🗑️ Liste löschen</button>`, sh => {
    sh.querySelector('[data-a=edit]').onclick = () => listEditor(l);
    sh.querySelector('[data-a=cleardone]').onclick = () => {
      snapshot(); state.items = state.items.filter(i => !(i.listId === l.id && i.done));
      save(); closeSheet(); render(); toast(`${done} erledigte Punkte entfernt (bleiben in der Suche)`, true);
    };
    sh.querySelector('[data-a=del]').onclick = () => {
      if (!confirm(`Liste „${l.name}“ mit allen Punkten löschen?`)) return;
      snapshot();
      state.lists = state.lists.filter(x => x.id !== l.id);
      state.items = state.items.filter(i => i.listId !== l.id);
      ui.list = state.lists[0] ? state.lists[0].id : null; ui.view = 'home';
      save(); closeSheet(); render(); toast(`Liste „${l.name}“ gelöscht`, true);
    };
  });
}

function itemMenu(id) {
  const it = itemById(id); if (!it) return;
  const others = state.lists.filter(l => l.id !== it.listId);
  openSheet(`<h3>${esc(it.title)}</h3>
    <div class="field"><input id="sh-title" value="${esc(it.title)}" maxlength="200"></div>
    <div class="actions"><button class="primary" id="sh-save">Umbenennen</button></div>
    <button class="opt" data-a="subs">☰ Unterpunkte ${ui.expanded.has(id) ? 'ausblenden' : 'anzeigen / hinzufügen'}</button>
    <button class="opt" data-a="cat">🗂️ Rubrik: ${esc(catName(itemCat(it)))}</button>
    ${others.map(l => `<button class="opt" data-move="${l.id}">➜ Verschieben nach ${esc(l.emoji || '')} ${esc(l.name)}</button>`).join('')}
    <button class="opt danger" data-a="del">🗑️ Löschen</button>`, sh => {
    const inp = sh.querySelector('#sh-title');
    const ren = () => {
      const t = inp.value.trim(); if (!t || t === it.title) { closeSheet(); return; }
      snapshot(); it.title = t; remember(t, it.subs.map(s => s.title)); save(); closeSheet(); render();
    };
    sh.querySelector('#sh-save').onclick = ren;
    inp.onkeydown = e => { if (e.key === 'Enter') ren(); };
    sh.querySelector('[data-a=subs]').onclick = () => { toggleExpand(id); closeSheet(); };
    sh.querySelector('[data-a=cat]').onclick = () => catPicker(it);
    sh.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
      snapshot(); it.listId = b.dataset.move; noteList(it.title, it.listId); save(); closeSheet(); render();
      toast(`Verschoben nach „${listById(b.dataset.move).name}“`, true);
    });
    sh.querySelector('[data-a=del]').onclick = () => { closeSheet(); deleteItem(id); };
  });
}

/* Versionsnummer: bei jeder Veröffentlichung zusammen mit CACHE in sw.js erhöhen */
const APP_VERSION = '65';
function mainMenu() {
  openSheet(`<h3>Menü</h3>
    <button class="opt" data-a="theme">🎨 Stil: ${THEMES[ui.theme].name}</button>
    <button class="opt" data-a="gh">☁️ Speicher im GitHub-Repo${sync.cfg ? ' (verbunden)' : ' (nicht verbunden)'}</button>
    ${sync.cfg ? '<button class="opt" data-a="share">📱 Weiteres Gerät verbinden (QR-Code)</button>' : ''}
    <button class="opt" data-a="export">⬇️ Sicherung herunterladen</button>
    <button class="opt" data-a="import">⬆️ Sicherung einspielen</button>
    <button class="opt" data-a="info">ℹ️ ${state.lists.length} Listen · ${state.items.length} Punkte · ${Object.keys(state.known).length} bekannte Punkte</button>
    <p class="hint app-ver">App-Version ${APP_VERSION} · ${Object.keys(ICON_PNG).length + CAT_PNG.size} gezeichnete Icons</p>`, sh => {
    sh.querySelector('[data-a=theme]').onclick = themeSheet;
    sh.querySelector('[data-a=gh]').onclick = ghSettings;
    const sb = sh.querySelector('[data-a=share]'); if (sb) sb.onclick = shareDevice;
    sh.querySelector('[data-a=export]').onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `todo-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      closeSheet();
    };
    sh.querySelector('[data-a=import]').onclick = () => {
      const f = document.createElement('input'); f.type = 'file'; f.accept = 'application/json,.json';
      f.onchange = async () => {
        try {
          const s = JSON.parse(await f.files[0].text());
          if (!s || !Array.isArray(s.lists) || !Array.isArray(s.items)) throw new Error('kein gültiges Format');
          if (!confirm('Aktuelle Daten durch die Sicherung ersetzen?')) return;
          snapshot(); state = Object.assign({ known: {}, ui: {} }, s);
          ui.list = state.lists[0] ? state.lists[0].id : null; ui.view = 'home';
          save(); closeSheet(); render(); toast('Sicherung eingespielt', true);
        } catch (e) { alert('Sicherung konnte nicht gelesen werden: ' + e.message); }
      };
      f.click();
    };
    sh.querySelector('[data-a=info]').onclick = closeSheet;
  });
}

/* ---------- Toast ---------- */
function toast(msg, withUndo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${withUndo && undoSnap ? '<button id="toast-undo">Rückgängig</button>' : ''}`;
  t.hidden = false;
  const u = $('#toast-undo'); if (u) u.onclick = undo;
  clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 4500);
}
function hideToast() { $('#toast').hidden = true; }

/* ---------- Ereignisse ---------- */
function toggleExpand(id) {
  if (ui.expanded.has(id)) ui.expanded.delete(id); else ui.expanded.add(id);
  renderList();
  if (ui.expanded.has(id)) {
    const it = itemById(id);
    if (it && !it.subs.length) { const el = document.querySelector(`[data-subadd="${id}"]`); if (el) el.focus(); }
  }
}

function openList(id) {
  if (ui.list !== id) { ui.showDone = false; clearAdd(); }
  ui.list = id; ui.view = 'list';
  save(); render();
  $('.list-body').scrollTop = 0;
}

$('#list-nav').addEventListener('click', e => { const b = e.target.closest('[data-list]'); if (b) openList(b.dataset.list); });
$('#btn-new-list').onclick = () => listEditor(null);
$('#btn-menu').onclick = mainMenu;
$('#btn-list-menu').onclick = listMenu;
$('#btn-sync').onclick = ghSettings;
$('#sync-status').onclick = ghSettings;
$('#list-title').onclick = () => { const l = listById(ui.list); if (l) listEditor(l); };
$('#btn-back').onclick = () => { ui.view = 'home'; render(); };
$('#btn-search-back').onclick = () => { $('#global-search').value = ''; ui.view = ui.list ? 'list' : 'home'; render(); };
$('#done-toggle').onclick = () => { ui.showDone = !ui.showDone; renderList(); };
$('#menu-toggle').onclick = () => { ui.showMenu = !ui.showMenu; if (!ui.showMenu) ui.favEdit = false; renderList(); };
$('#menu-fav').onclick = () => { ui.menuFav = !ui.menuFav; ui.favEdit = false; localStorage.setItem('todo-ui-menufav', ui.menuFav ? '1' : ''); renderList(); };
$('#menu-view').onclick = () => { ui.menuTiles = !ui.menuTiles; localStorage.setItem('todo-ui-menuview', ui.menuTiles ? 'tiles' : 'list'); renderList(); };
$('#menu-filter').onchange = e => { ui.menuList = e.target.value; localStorage.setItem('todo-ui-menulist', ui.menuList); renderList(); };

/* Akkordeon: je Ebene ist nur eine Gruppe offen; beim Öffnen schließen die Geschwister samt ihren Untergruppen */
function openOnly(id) {
  const cut = id.indexOf(':') + 1, prefix = id.slice(0, cut), c = CAT_BY_ID[id.slice(cut)];
  const close = x => { ui.catOpen.delete(prefix + x.id); (x.children || []).forEach(close); };
  if (c) ((c.parent ? c.parent.children : CATS) || []).forEach(x => { if (x !== c) close(x); });
  ui.catOpen.add(id);
}
function onItemsClick(e) {
  const f = e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); favAction(f.dataset.fav); return; }
  const g = e.target.closest('[data-cat]');
  if (g) { const id = g.dataset.cat; if (ui.catOpen.has(id)) ui.catOpen.delete(id); else openOnly(id); saveCatOpen(); renderList(); return; }
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  e.stopPropagation();
  const li = btn.closest('.item, .tile'); const id = li && li.dataset.id;
  if (li && li.dataset.k !== undefined) { const a = btn.dataset.act; if (a === 'fav') toggleFav(li.dataset.k); else if (a === 'kmenu') knownMenu(li.dataset.k); else adoptKnown(li.dataset.k); return; }
  switch (btn.dataset.act) {
    case 'toggle': toggleItem(id); break;
    case 'expand': toggleExpand(id); break;
    case 'star': { const it = itemById(id); snapshot(); it.star = !it.star; save(); renderList(); break; }
    case 'menu': itemMenu(id); break;
    case 'sub': toggleSub(id, btn.dataset.sub); break;
    case 'preset': { const it = itemById(id); if (it && it.fak) setFak(it, 1); break; }
    case 'pminus': stepPortions(id, -1); break;
    case 'pplus': stepPortions(id, 1); break;
    case 'zminus': stepZutat(id, btn.dataset.sub, -1); break;
    case 'zplus': stepZutat(id, btn.dataset.sub, 1); break;
    case 'delsub': deleteSub(id, btn.dataset.sub); break;
    case 'solosub': { const it = itemById(id), s = it && it.subs.find(x => x.id === btn.dataset.sub); if (s) adoptSolo(isRecipe(it) && parseZutat(s.title) ? subText(it, s) : s.title); break; }
  }
}
$('#open-items').addEventListener('click', onItemsClick);
$('#done-items').addEventListener('click', onItemsClick);
$('#menu-items').addEventListener('click', onItemsClick);
function onSubKey(e) {
  const inp = e.target; if (!inp.dataset || !inp.dataset.subadd) return;
  if (e.key === 'Enter') { e.preventDefault(); const v = inp.value; inp.value = ''; addSub(inp.dataset.subadd, v); }
}
$('#open-items').addEventListener('keydown', onSubKey);
$('#done-items').addEventListener('keydown', onSubKey);

const addInput = $('#add-input');
addInput.addEventListener('input', () => { ui.sel = -1; renderSuggest(); });
addInput.addEventListener('focus', renderSuggest);
addInput.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== addInput) $('#suggest').hidden = true; }, 150));
addInput.addEventListener('keydown', e => {
  const n = ui.suggestions.length;
  if (e.key === 'ArrowUp' && n) { e.preventDefault(); ui.sel = ui.sel <= 0 ? n - 1 : ui.sel - 1; renderSuggest(); }
  else if (e.key === 'ArrowDown' && n) { e.preventDefault(); ui.sel = ui.sel >= n - 1 ? -1 : ui.sel + 1; renderSuggest(); }
  else if (e.key === 'Escape') { clearAdd(); }
});
$('#suggest').addEventListener('mousedown', e => e.preventDefault()); // Fokus im Eingabefeld halten
$('#suggest').addEventListener('click', e => { const b = e.target.closest('[data-sg]'); if (b) { applySuggestion(+b.dataset.sg); addInput.focus(); } });
$('#add-form').addEventListener('submit', e => { e.preventDefault(); submitAdd(); addInput.focus(); });

$('#global-search').addEventListener('input', () => {
  const q = $('#global-search').value.trim();
  if (q) { ui.view = 'search'; render(); }
  else { ui.view = ui.list ? 'list' : 'home'; render(); }
});
$('#search-results').addEventListener('click', e => {
  const a = e.target.closest('[data-add]'), f = e.target.closest('[data-forget]');
  if (a) {
    const k = state.known[a.dataset.add]; if (!k || !ui.list) return;
    const items = itemsOf(ui.list), key = a.dataset.add;
    const open = items.find(i => !i.done && norm(i.title) === key);
    const done = items.find(i => i.done && norm(i.title) === key);
    if (open) toast(`„${k.title}“ steht schon auf der Liste`);
    else if (done) reopenItem(done);
    else { addItem(k.title, k.subs && !k.sub ? k.subs : null); toast(`„${k.title}“ hinzugefügt`, true); }
    renderSearch();
  }
  if (f) {
    const k = state.known[f.dataset.forget];
    if (k && confirm(`„${k.title}“ aus den bekannten Punkten entfernen?`)) { snapshot(); delete state.known[f.dataset.forget]; save(); renderSearch(); }
  }
});

$('#sheet-backdrop').onclick = closeSheet;
$('#sheet').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); initBase(); render(); } }); // zweiter Tab

/* ---------- Synchronisation über das GitHub-Repo ----------
   Gemeinsamer Speicher ist eine JSON-Datei im Repo (Standard: Branch „daten“, Datei „todo-daten.json“),
   gelesen und geschrieben über die GitHub-API mit einem Token, das auf jedem Gerät einmal eingetragen wird.
   Jeder Eintrag (Liste, Punkt, bekannter Punkt) trägt seine Änderungszeit „upd“, Löschungen bleiben
   90 Tage als Grabstein in „deleted“. So lassen sich gleichzeitige Änderungen von PC und Handy
   eintragsweise zusammenführen: Die jüngere Änderung gewinnt, nichts wird blind überschrieben. */
const GHKEY = 'todo-github';
const GH_DEFAULT = { owner: 'Ib4neZ89', repo: 'To-Do-List', branch: 'daten', path: 'todo-daten.json', token: '' };
const sync = { cfg: loadCfg(), base: null, timer: null, busy: false, again: false, status: 'local', last: 0 };

function loadCfg() { try { const c = JSON.parse(localStorage.getItem(GHKEY)); return c && c.token ? c : null; } catch (e) { return null; } }
function entities(s) {
  const m = new Map();
  s.lists.forEach(l => m.set('l:' + l.id, l));
  s.items.forEach(i => m.set('i:' + i.id, i));
  Object.entries(s.known).forEach(([k, v]) => m.set('k:' + k, v));
  return m;
}
const bare = o => { const c = Object.assign({}, o); delete c.upd; return JSON.stringify(c); };
function initBase() { sync.base = new Map([...entities(state)].map(([id, o]) => [id, bare(o)])); }

/* vor jedem Speichern: geänderte Einträge mit Zeit versehen, verschwundene als gelöscht vermerken */
function stamp() {
  const now = Date.now(), m = entities(state);
  state.deleted = state.deleted || {};
  delete state.fresh;
  if (!sync.base) initBase();
  m.forEach((o, id) => { if (sync.base.get(id) !== bare(o) || !o.upd) { o.upd = now; delete state.deleted[id]; } });
  sync.base.forEach((_, id) => { if (!m.has(id)) state.deleted[id] = now; });
  initBase();
}

function merge(a, b) {
  const del = Object.assign({}, b.deleted || {});
  Object.entries(a.deleted || {}).forEach(([k, t]) => { if (!(del[k] >= t)) del[k] = t; });
  const ea = entities(a), eb = entities(b);
  const out = { version: 1, lists: [], items: [], known: {}, deleted: {}, ui: a.ui };
  new Set([...ea.keys(), ...eb.keys()]).forEach(id => {
    const x = ea.get(id), y = eb.get(id);
    const o = !x ? y : !y ? x : ((y.upd || 0) > (x.upd || 0) ? y : x);
    if ((del[id] || 0) >= (o.upd || 0)) return;
    const c = JSON.parse(JSON.stringify(o));
    if (id[0] === 'l') out.lists.push(c); else if (id[0] === 'i') out.items.push(c); else out.known[id.slice(2)] = c;
  });
  const limit = Date.now() - 90 * 864e5;
  Object.entries(del).forEach(([k, t]) => { if (t > limit) out.deleted[k] = t; });
  out.lists.sort((x, y) => (x.created || 0) - (y.created || 0));
  return out;
}
/* vergleichbare Form ohne Reihenfolge und Ansichtszustand */
function canon(s) {
  const byId = arr => arr.slice().sort((x, y) => (x.id < y.id ? -1 : 1));
  const keys = o => Object.keys(o || {}).sort().reduce((r, k) => (r[k] = o[k], r), {});
  return JSON.stringify({ lists: byId(s.lists || []), items: byId(s.items || []), known: keys(s.known), deleted: keys(s.deleted) });
}
const payload = s => ({ version: 1, saved: new Date().toISOString(), lists: s.lists, items: s.items, known: s.known, deleted: s.deleted || {} });

function adopt(s) {
  state = s;
  state.ui = { list: ui.list };
  if (!listById(ui.list)) { ui.list = state.lists[0] ? state.lists[0].id : null; if (!ui.list) ui.view = 'home'; state.ui.list = ui.list; }
  initBase();
  localStorage.setItem(KEY, JSON.stringify(state));
  if ($('#sheet').hidden) render(); // offenes Menü nicht unter den Fingern neu zeichnen
}

async function api(path, opt) {
  const c = sync.cfg; opt = opt || {};
  const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}${path}`, Object.assign({ cache: 'no-store' }, opt, {
    headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + c.token, 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
  }));
  if (r.status === 404) return null;
  if (!r.ok) { const e = new Error('GitHub ' + r.status); e.status = r.status; try { e.detail = (await r.json()).message; } catch (_) { /* leer */ } throw e; }
  return r.json();
}
function b64e(str) {
  const bytes = new TextEncoder().encode(str); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), ch => ch.charCodeAt(0)));
const filePath = () => sync.cfg.path.split('/').map(encodeURIComponent).join('/');

async function readRemote() {
  const f = await api(`/contents/${filePath()}?ref=${encodeURIComponent(sync.cfg.branch)}`);
  if (!f) return { data: null, sha: null };
  const txt = f.content ? b64d(f.content) : b64d((await api(`/git/blobs/${f.sha}`)).content); // > 1 MB: über den Blob
  return { data: JSON.parse(txt), sha: f.sha };
}
async function ensureBranch() {
  const b = sync.cfg.branch;
  if (await api(`/git/ref/heads/${encodeURIComponent(b)}`)) return;
  const repo = await api('');
  if (!repo) { const e = new Error('Repo nicht gefunden'); e.status = 404; throw e; }
  const base = await api(`/git/ref/heads/${encodeURIComponent(repo.default_branch)}`);
  await api('/git/refs', { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + b, sha: base.object.sha }) });
}

async function syncNow() {
  if (!sync.cfg) return;
  if (sync.busy) { sync.again = true; return; }
  clearTimeout(sync.timer); sync.timer = null;
  sync.busy = true; setStatus('busy');
  try {
    for (let a = 0; a < 4; a++) {
      const r = await readRemote();
      const remote = r.data || { lists: [], items: [], known: {}, deleted: {} };
      // neues Gerät ohne eigene Einträge: Stand aus dem Repo übernehmen statt die Startliste dazuzumischen
      const pristine = state.fresh || (state.lists.length === 1 && !state.items.length && !Object.keys(state.known).length); // nur die unberührte Startliste
      const merged = pristine && r.data ? merge({ lists: [], items: [], known: {}, deleted: {}, ui: state.ui }, remote) : merge(state, remote);
      if (canon(merged) !== canon(state)) adopt(merged);
      if (r.data && canon(merged) === canon(remote)) break;
      if (!r.sha) await ensureBranch();
      const body = { message: 'Listen aktualisiert', content: b64e(JSON.stringify(payload(merged), null, 1)), branch: sync.cfg.branch };
      if (r.sha) body.sha = r.sha;
      try { await api(`/contents/${filePath()}`, { method: 'PUT', body: JSON.stringify(body) }); break; }
      catch (e) { if ((e.status === 409 || e.status === 422) && a < 3) continue; throw e; } // inzwischen anders gespeichert: neu lesen und zusammenführen
    }
    sync.last = Date.now();
    setStatus('ok');
  } catch (e) {
    console.warn('Abgleich fehlgeschlagen', e);
    setStatus(e.status === 401 || e.status === 403 ? 'auth' : e.status === 404 ? 'missing' : 'err', e.detail || e.message);
  } finally {
    sync.busy = false;
    if (sync.again) { sync.again = false; syncNow(); }
  }
}
/* nach jeder Änderung: kurz sammeln, dann abgleichen */
function syncPush() {
  if (!sync.cfg) return;
  setStatus('busy');
  clearTimeout(sync.timer);
  sync.timer = setTimeout(syncNow, 1500);
}

function setStatus(st, detail) {
  sync.status = st;
  const el = $('#sync-status'); if (!el) return;
  const t = {
    local: ['Nur auf diesem Gerät', 'Kein Repo verbunden: Menü ⋮ → Speicher im GitHub-Repo'],
    busy: ['Speichere …', 'Abgleich mit dem Repo läuft'],
    ok: ['Mit Repo abgeglichen', 'Gleicher Stand auf allen Geräten, die mit dem Repo verbunden sind'],
    err: ['Abgleich gestört', 'Keine Verbindung zu GitHub. Änderungen bleiben auf diesem Gerät und werden nachgeholt.'],
    auth: ['Token ungültig', 'GitHub lehnt das Token ab: Menü ⋮ → Speicher im GitHub-Repo'],
    missing: ['Repo nicht gefunden', 'Repo-Name oder Token-Berechtigung prüfen: Menü ⋮ → Speicher im GitHub-Repo'],
  }[st];
  el.textContent = t[0]; el.title = t[1] + (detail ? ` (${detail})` : ''); el.className = 'sync ' + st;
  document.querySelectorAll('.sync-dot').forEach(d => { d.className = 'sync-dot ' + st; d.title = t[0] + ' – antippen für Einstellungen'; });
}

function ghSettings() {
  const c = Object.assign({}, GH_DEFAULT, sync.cfg || {});
  openSheet(`<h3>Speicher im GitHub-Repo</h3>
    ${sync.cfg ? '<button class="primary big-share" id="gh-share">📱 Weiteres Gerät verbinden (QR-Code)</button>'
      : '<p class="sheet-text note-box"><b>Dieses Gerät ist noch nicht verbunden.</b> Am einfachsten: auf einem schon verbundenen Gerät (Smartphone oder PC) Menü ⋮ → „📱 Weiteres Gerät verbinden (QR-Code)“ antippen und den Code mit der Kamera dieses Geräts scannen.</p>'}
    <p class="sheet-text">Die Listen werden als Datei <code>${esc(c.path)}</code> im Branch <code>${esc(c.branch)}</code> des Repos gespeichert.
      Auf jedem Gerät einmal ein Token eintragen: GitHub → Settings → Developer settings → Fine-grained tokens,
      nur dieses Repo, Berechtigung „Contents: Read and write“. Das Token bleibt nur in diesem Browser.</p>
    <div class="field"><label>Besitzer</label><input id="gh-owner" value="${esc(c.owner)}" autocapitalize="off" spellcheck="false"></div>
    <div class="field"><label>Repo</label><input id="gh-repo" value="${esc(c.repo)}" autocapitalize="off" spellcheck="false"></div>
    <div class="field"><label>Token</label><input id="gh-token" type="password" value="${esc(c.token)}" placeholder="github_pat_…" autocapitalize="off" spellcheck="false"></div>
    <p class="sheet-text" id="gh-msg"></p>
    <div class="actions">${sync.cfg ? '<button id="gh-off">Trennen</button>' : '<button data-close>Abbrechen</button>'}<button class="primary" id="gh-ok">Verbinden</button></div>`, sh => {
    const msg = sh.querySelector('#gh-msg');
    const share = sh.querySelector('#gh-share'); if (share) share.onclick = shareDevice;
    sh.querySelector('#gh-ok').onclick = async () => {
      const cfg = Object.assign({}, c, { owner: sh.querySelector('#gh-owner').value.trim(), repo: sh.querySelector('#gh-repo').value.trim(), token: sh.querySelector('#gh-token').value.trim() });
      if (!cfg.owner || !cfg.repo || !cfg.token) { msg.textContent = 'Bitte alle Felder ausfüllen.'; return; }
      msg.textContent = 'Prüfe Zugang …';
      const old = sync.cfg; sync.cfg = cfg;
      try {
        const repo = await api('');
        if (!repo) throw Object.assign(new Error('Repo nicht gefunden oder Token ohne Zugriff darauf'), { status: 404 });
        if (repo.permissions && !repo.permissions.push) throw new Error('Token darf nicht schreiben (Contents: Read and write fehlt)');
        localStorage.setItem(GHKEY, JSON.stringify(cfg));
        closeSheet(); toast('Mit dem Repo verbunden'); syncNow();
      } catch (e) {
        sync.cfg = old;
        msg.textContent = e.status === 401 ? 'Token ungültig oder abgelaufen.' : 'Verbindung fehlgeschlagen: ' + (e.detail || e.message);
      }
    };
    const off = sh.querySelector('#gh-off');
    if (off) off.onclick = () => { localStorage.removeItem(GHKEY); sync.cfg = null; setStatus('local'); closeSheet(); toast('Repo getrennt, Daten bleiben auf diesem Gerät'); };
  });
}

/* Weiteres Gerät verbinden: Link mit den Zugangsdaten im #-Teil (wird nie an einen Server geschickt), als QR-Code
   zum Abscannen mit dem Handy. Das Token steckt im Code, deshalb nur selbst scannen und nicht weitergeben. */
const b64u = str => b64e(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function loadQrLib() {
  return window.qrcode ? Promise.resolve() : new Promise((ok, fail) => { const sc = document.createElement('script'); sc.src = 'qrcode.js'; sc.onload = ok; sc.onerror = fail; document.head.appendChild(sc); });
}
async function shareDevice() {
  const c = sync.cfg; if (!c) return;
  const link = location.origin + location.pathname + '#verbinden=' + b64u(JSON.stringify({ o: c.owner, r: c.repo, b: c.branch, p: c.path, t: c.token }));
  try { await loadQrLib(); } catch (e) { toast('QR-Code konnte nicht geladen werden (offline?)'); return; }
  const q = qrcode(0, 'L'); q.addData(link); q.make();
  openSheet(`<h3>📱 Weiteres Gerät verbinden</h3>
    <p class="sheet-text">Den Code mit der Kamera des Handys scannen und den Link öffnen. Die App fragt dort einmal nach und gleicht danach automatisch ab – auf allen Geräten derselbe Stand.</p>
    <div class="qr-box">${q.createSvgTag({ cellSize: 4, margin: 3, scalable: true })}</div>
    <p class="sheet-text warn">⚠️ Der Code enthält deinen Zugangsschlüssel zum Speicher. Nur selbst scannen, nicht fotografieren, teilen oder weiterschicken.</p>
    <div class="actions"><button id="qr-copy">Link kopieren</button><button class="primary" data-close>Fertig</button></div>`, sh => {
    sh.querySelector('#qr-copy').onclick = () => navigator.clipboard.writeText(link).then(() => toast('Link kopiert – nur auf eigenen Geräten öffnen'), () => toast('Kopieren nicht möglich'));
  });
}
function handleConnect() {
  const m = location.hash.match(/[#&]verbinden=([^&]+)/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search); // Token nicht in der Adresszeile stehen lassen
  let c;
  try { const o = decodeOrder(decodeURIComponent(m[1])); c = { owner: o.o, repo: o.r, branch: o.b || GH_DEFAULT.branch, path: o.p || GH_DEFAULT.path, token: o.t }; } catch (e) { c = null; }
  if (!c || !c.owner || !c.repo || !c.token) { toast('Verbindungslink konnte nicht gelesen werden'); return; }
  const same = sync.cfg && sync.cfg.token === c.token && sync.cfg.repo === c.repo;
  if (same) { toast('Dieses Gerät ist schon verbunden'); syncNow(); return; }
  openSheet(`<h3>Mit dem gemeinsamen Speicher verbinden?</h3>
    <p class="sheet-text">Dieses Gerät gleicht danach seine Listen mit dem Repo <code>${esc(c.owner)}/${esc(c.repo)}</code> ab, wie deine anderen Geräte. Einträge, die schon auf diesem Gerät stehen, bleiben erhalten und werden zusammengeführt.</p>
    <p class="sheet-text" id="cn-msg"></p>
    <div class="actions"><button data-close>Abbrechen</button><button class="primary" id="cn-ok">Verbinden</button></div>`, sh => {
    sh.querySelector('#cn-ok').onclick = async () => {
      const msg = sh.querySelector('#cn-msg'); msg.textContent = 'Prüfe Zugang …';
      const old = sync.cfg; sync.cfg = c;
      try {
        const repo = await api('');
        if (!repo) throw Object.assign(new Error('Repo nicht gefunden oder Token ohne Zugriff darauf'), { status: 404 });
        localStorage.setItem(GHKEY, JSON.stringify(c));
        closeSheet(); toast('Verbunden – gleicher Stand wie auf deinen anderen Geräten'); syncNow();
      } catch (e) { sync.cfg = old; msg.textContent = e.status === 401 ? 'Token ungültig oder abgelaufen.' : 'Verbindung fehlgeschlagen: ' + (e.detail || e.message); }
    };
  });
}
window.addEventListener('hashchange', handleConnect);

/* regelmäßig und beim Zurückkehren zur App abgleichen, damit Änderungen vom anderen Gerät ankommen */
setInterval(() => { if (sync.cfg && document.visibilityState === 'visible' && Date.now() - sync.last > 25000) syncNow(); }, 30000);
document.addEventListener('visibilitychange', () => { if (sync.cfg) syncNow(); });
window.addEventListener('online', () => { if (sync.cfg) syncNow(); });

/* ---------- Einkaufsauftrag von außen (z. B. aus der Kochbuch-App) ----------
   Link: …/#einkauf=<base64url von JSON>  mit
   {"rezept":"Titel","id":"rezept-id","portionen":4,"zutaten":[{"menge":500,"einheit":"g","zutat":"Mehl"}]}
   Die App fragt nach, in welche Liste, und legt das Rezept als Punkt mit den Zutaten als Unterpunkten an. */
function decodeOrder(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  const bin = atob(s), bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
function zutatText(z) {
  if (typeof z === 'string') return z.trim();
  const m = z.menge === null || z.menge === undefined || z.menge === '' ? '' : String(z.menge).replace('.', ',');
  return [m, (z.einheit || '').trim(), (z.zutat || '').trim()].filter(Boolean).join(' ');
}
function handleOrder() {
  const m = location.hash.match(/[#&]einkauf=([^&]+)/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  let o;
  try { o = decodeOrder(decodeURIComponent(m[1])); } catch (e) { toast('Einkaufsauftrag konnte nicht gelesen werden'); return; }
  const title = String(o.rezept || '').trim();
  const subs = (Array.isArray(o.zutaten) ? o.zutaten : []).map(zutatText).filter(Boolean);
  if (!title) { toast('Einkaufsauftrag ohne Rezeptnamen'); return; }
  if (!state.lists.length) state.lists.push({ id: uid(), name: 'Einkaufen', emoji: '🛒', created: Date.now() });
  const def = (state.lists.find(l => /einkauf/i.test(l.name)) || listById(ui.list) || state.lists[0]).id;
  openSheet(`<h3>🛒 Einkaufsauftrag</h3>
    <p class="hint"><b>${esc(title)}</b>${o.portionen ? ` · ${esc(portText(Number(o.portionen) || 0))} Portionen` : ''} · ${subs.length} Zutaten</p>
    ${subs.length ? `<p class="hint">${subs.map(esc).join(', ')}</p>` : ''}
    <div class="field"><select id="ord-list" aria-label="Liste">${state.lists.map(l => `<option value="${l.id}" ${l.id === def ? 'selected' : ''}>${esc((l.emoji ? l.emoji + ' ' : '') + l.name)}</option>`).join('')}</select></div>
    <div class="actions"><button data-close>Abbrechen</button><button class="primary" id="ord-ok">Übernehmen</button></div>`, sh => {
    sh.querySelector('#ord-ok').onclick = () => {
      const lid = sh.querySelector('#ord-list').value;
      closeSheet(); openList(lid); addItem(title, subs, Number(o.portionen) || 0);
      toast(`„${title}“ mit ${subs.length} Zutaten übernommen`, true);
    };
  });
}
window.addEventListener('hashchange', handleOrder);

initBase();
applyTheme();
render();
setStatus(sync.cfg ? 'busy' : 'local');
if (sync.cfg) syncNow();
handleConnect();
handleOrder();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Neue Fassung: sobald der neue Service Worker übernimmt, einmal neu laden (nicht beim allerersten Start)
  const hadSW = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
}
