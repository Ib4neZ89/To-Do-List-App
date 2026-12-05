'use strict';
/* ---------- Kleine Icons für Punkte, Unterpunkte und Rubriken ----------
   1. Gezeichnete Icons (SVG) für Dinge, bei denen man Größe/Form unterscheiden muss – Batterien
      maßstabsgetreu: alle im selben Maßstab (1 Einheit = 1 mm, Bildfläche 28 × 56 mm), damit AA neben AAA
      sichtbar größer ist und eine Knopfzelle klein und flach wirkt.
   2. Sonst ein Symbol (Emoji) per Stichwort im Titel.
   3. Sonst blass das Symbol der Rubrik (nur bei Punkten, nicht bei Unterpunkten). */

const BAT = {
  // Abmessungen in mm (Durchmesser × Länge) nach IEC
  AA:  { w: 14.5, h: 50.5, name: 'AA (Mignon, LR6)' },
  AAA: { w: 10.5, h: 44.5, name: 'AAA (Micro, LR03)' },
  C:   { w: 26.2, h: 50.0, name: 'C (Baby, LR14)' },
};
function svgWrap(inner, title) {
  return `<svg class="bat" viewBox="0 0 28 56" aria-hidden="true">${inner}</svg>`;
}
/* Rundzelle stehend, Pluspol oben; x = linke Kante in mm */
function cylinder(t, x) {
  const b = BAT[t], top = 56 - b.h, nub = Math.max(1.2, b.h * 0.03), nw = b.w * 0.36;
  const band = (b.h - nub) * 0.34;
  return `<rect x="${x + (b.w - nw) / 2}" y="${top}" width="${nw}" height="${nub + 0.6}" rx="0.5" fill="#b9bec2"/>
    <rect x="${x}" y="${top + nub}" width="${b.w}" height="${b.h - nub}" rx="1.4" fill="#2f3437"/>
    <rect x="${x}" y="${top + nub}" width="${b.w}" height="${band}" rx="1.4" fill="#e0a92b"/>
    <rect x="${x}" y="${top + nub + band - 1.4}" width="${b.w}" height="1.4" fill="#e0a92b"/>
    <rect x="${x + b.w * 0.14}" y="${top + nub + 1}" width="${b.w * 0.14}" height="${b.h - nub - 2}" rx="0.7" fill="#fff" opacity=".28"/>`;
}
function pic(inner) { return `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`; }
const SVG_ICONS = {
  // Turnbox: kleine Kunststoffkiste mit Utensilien zum Zigarettendrehen
  turnbox: () => pic(`<rect x="3" y="10" width="18" height="10" rx="2" fill="#4f7fd0"/><rect x="2.5" y="7" width="19" height="4" rx="1.5" fill="#79a2e6"/>
    <rect x="12" y="3.2" width="8" height="2.6" rx="1" fill="#fff" stroke="#9aa3a8" stroke-width=".6" transform="rotate(-15 16 4.5)"/><rect x="18.3" y="2.2" width="2" height="2.6" rx=".6" fill="#e08a3c" transform="rotate(-15 16 4.5)"/>
    <rect x="9" y="13" width="6" height="2" rx="1" fill="#dbe7fb"/>`),
  // CPAP-Maske (Überdruck bei Schlafapnoe): schlafendes Gesicht mit Nasen-Mund-Maske und Schlauch
  cpap: () => pic(`<circle cx="11" cy="11" r="9.2" fill="#ffd25a" stroke="#d9a520" stroke-width=".8"/>
    <path d="M6 8.6q1.6 1.3 3.2 0M12.8 8.6q1.6 1.3 3.2 0" fill="none" stroke="#5b4a1c" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M8 12.2q3-2.4 6 0l.6 3.6q-3.6 2.6-7.2 0z" fill="#d6ecfa" stroke="#4d8fc4" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M7.2 13.4 3.4 12M14.8 13.4l3.8-1.4" stroke="#4d8fc4" stroke-width="1" stroke-linecap="round"/>
    <path d="M11 17.6q0 3 3.5 3.6t5.5 1.6" fill="none" stroke="#8d969b" stroke-width="2.2" stroke-linecap="round"/>
    <text x="19.2" y="6.4" font-size="5.5" font-weight="700" fill="#4d8fc4" font-family="sans-serif">z</text>`),
  // Kimme: kleine Leiste mit V-Nut, in der beim Drehen das Blättchen liegt (Stirnansicht)
  kimme: () => pic(`<path d="M2.5 9h5.5l4 6 4-6h5.5v9.5a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5z" fill="#c9965c" stroke="#8a5a2b" stroke-width="1" stroke-linejoin="round"/>
    <path d="M7.2 7.6 12 14.2l4.8-6.6" fill="none" stroke="#8d969b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.2 7.6 12 14.2l4.8-6.6" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`),
  AA: () => svgWrap(cylinder('AA', (28 - BAT.AA.w) / 2)),
  AAA: () => svgWrap(cylinder('AAA', (28 - BAT.AAA.w) / 2)),
  C: () => svgWrap(cylinder('C', (28 - BAT.C.w) / 2)),
  // AA und AAA nebeneinander im selben Maßstab
  batterien: () => svgWrap(cylinder('AA', 0.5) + cylinder('AAA', 16.5)),
  // 9-V-Block 26,5 × 17,5 × 48,5 mm mit den zwei Druckknöpfen
  '9V': () => svgWrap(`<rect x="7.5" y="5.5" width="4" height="3" rx="0.6" fill="#b9bec2"/><rect x="16.5" y="5.5" width="4" height="3" rx="1.5" fill="#b9bec2"/>
    <rect x="0.75" y="7.5" width="26.5" height="48.5" rx="2" fill="#2f3437"/><rect x="0.75" y="7.5" width="26.5" height="14" rx="2" fill="#e0a92b"/>
    <text x="14" y="42" font-size="11" font-weight="700" fill="#fff" text-anchor="middle" font-family="sans-serif">9V</text>`),
  // Knopfzelle CR2032: Ø 20 mm, 3,2 mm hoch – liegend von oben gesehen
  knopf: key => svgWrap(`${key ? `<g fill="none" stroke="#7a8086" stroke-width="2.2"><circle cx="14" cy="9" r="5"/><path d="M14 14v13M14 21h4M14 25h3"/></g>` : ''}
    <circle cx="14" cy="45" r="10" fill="#c3c8cc"/><circle cx="14" cy="45" r="10" fill="none" stroke="#8d9398" stroke-width="1"/>
    <circle cx="14" cy="45" r="7.6" fill="#dfe3e6"/>
    <text x="14" y="49.5" font-size="11" font-weight="700" fill="#6b7176" text-anchor="middle" font-family="sans-serif">+</text>`),
};
const SVG_RULES = [
  { re: /\bkimme/i, icon: 'kimme', name: 'Kimme – Leiste mit V-Nut als Ablage für das Blättchen beim Drehen' },
  { re: /\b9 ?V\b|9-volt|e-block/i, icon: '9V', name: '9-V-Block · 26,5 × 17,5 × 48,5 mm' },
  { re: /\b(baby|LR14)\b/i, icon: 'C', name: BAT.C.name + ' · Ø 26,2 × 50 mm' },
];

/* Stichwort → Symbol (Teilwort, klein; Wörter ≤ 3 Zeichen nur am Wortanfang, längster Treffer gewinnt) */
const ICON_WORDS = {
  '🍅': ['tomate'], '🥒': ['gurke'], '🫑': ['paprika'], '🧅': ['zwiebel'], '🧄': ['knoblauch'], '🥔': ['kartoffel'],
  '🥕': ['karotte', 'möhre'], '🥬': ['salat', 'salatherz', 'spinat', 'rucola', 'kohl'], '🥦': ['brokkoli', 'blumenkohl'],
  '🍄': ['pilz', 'champignon'], '🌽': ['mais', 'mais für angeln'], '🥑': ['avocado'], '🍆': ['aubergine'], '🥜': ['nüsse', 'erdnuss', 'studentenfutter'],
  '🍎': ['apfel', 'äpfel'], '🍌': ['banane'], '🍋': ['zitrone', 'limette'], '🍊': ['grapefruit', 'orange', 'mandarine'], '🍐': ['birne'],
  '🍇': ['traube'], '🍓': ['erdbeer', 'himbeer'], '🫐': ['heidelbeer', 'blaubeer', 'brombeer', 'johannisbeer', 'beere'], '🍒': ['kirsche'], '🍉': ['wassermelone', 'melone'], '🍈': ['honigmelone'], '🍍': ['ananas'], '🥭': ['mango'], '🥝': ['kiwi'], '🍑': ['pfirsich', 'nektarine', 'aprikose'],
  '🥛': ['milch', 'joghurt', 'quark', 'sahne', 'schmand', 'kefir', 'crème', 'creme'], '🧀': ['käse', 'gouda', 'feta', 'mozzarella', 'parmesan', 'camembert'],
  '🥚': ['eier', 'ei'], '🧈': ['butter', 'margarine'], '🍞': ['brot', 'toast'], '🥖': ['brötchen', 'baguette'], '🥐': ['croissant'], '🥨': ['brezel'],
  '🍝': ['nudel', 'spaghetti', 'penne', 'fusilli', 'gnocchi', 'lasagne'], '🍚': ['reis'], '🍕': ['pizza', 'tkp', 'flammkuchen'], '🌮': ['tortilla', 'wraps', 'nachos'],
  '🥩': ['fleisch', 'hack', 'steak', 'gulasch', 'schnitzel', 'sucuk', 'schwein'], '🍗': ['hähnchen', 'huhn', 'pute', 'chicken'], '🥓': ['speck', 'bacon', 'schinken'],
  '🌭': ['wurst', 'würstchen', 'salami'], '🐟': ['fisch', 'aal', 'brathering', 'hering in', 'matjes', 'lachs', 'thunfisch', 'köfi', 'sardine', 'sardelle', 'makrele', 'rollmops', 'forelle', 'kabeljau'], '🦐': ['garnele'], '🍯': ['honig', 'marmelade', 'konfitüre', 'nutella', 'aufstrich'],
  '🍫': ['schoko', 'süßes', 'süßigkeit', 'süsses'], '🍪': ['keks', 'butterkeks', 'lebkuchen'], '🍦': ['eis'], '🍬': ['bonbon', 'gummi', 'kracher'], '🍿': ['chips', 'snack', 'flips', 'popcorn'], '🍰': ['kuchen'],
  '🧂': ['salz', 'pfeffer', 'gewürz'], '🫒': ['öl', 'olive'], '🥫': ['dose', 'konserve', 'passierte', 'tomatenmark', 'brühe', 'soße', 'sauce', 'fruchtcocktail'], '🌾': ['mehl', 'futter'],
  '💧': ['wasser'], '☕': ['kaffee'], '🍵': ['tee'], '🍺': ['bier'], '🍷': ['wein'], '🍾': ['sekt'], '🥣': ['tomatensuppe', 'kartoffelsuppe', 'kartoffelsuppe'], '🍖': ['leberkäse'], '🍶': ['apfelessig', 'essig'], '🍽️': ['spülmaschinensalz', 'spülmaschinentabs'], '🧃': ['saft', 'ananassaft'], '🥤': ['sprite', 'cola', 'coke', 'spezi', 'limo', 'smoothie', 'fanta', 'getränk'],
  '🚿': ['dusch'], '🧴': ['shampoo', 'deo', 'lotion', 'sonnencreme', 'aftershave', 'haarspray', 'creme '], '🪥': ['zahn'], '🪒': ['rasier', 'barttrimmer'],
  '🧼': ['seife'], '🧻': ['klopapier', 'toilettenpapier', 'küchenrolle', 'taschentücher', 'feuchtie'], '🩹': ['pflaster'], '💊': ['medikament', 'medizin', 'tablette'],
  '🧽': ['schwamm', 'spüli', 'spülmittel', 'reiniger', 'lappen', 'scheuermilch'], '🗑️': ['müll'], '🕯️': ['kerze', 'teelicht'], '🧺': ['waschmittel', 'weichspüler'], '👝': ['kulturbeutel'],
  '🔨': ['hammer'], '🔩': ['schraube', 'dübel', 'nagel'], '🛠️': ['werkzeug'], '🪚': ['säge'], '🖌️': ['pinsel', 'farbe', 'lack'],
  '🔋': ['akku', 'powerbank'], '🔌': ['kabel', 'ladegerät', 'stecker', 'adapter', 'steckdose', 'reiseadapter'], '💡': ['lampe', 'glühbirne', 'leuchtmittel'], '🎧': ['headset', 'kopfhörer'], '⌚': ['smartwatch', 'uhr'],
  '🎣': ['rute', 'ruten', 'angel', 'rodpod'], '🥅': ['kescher'], '🪱': ['wurm', 'würmer', 'maden'], '🪣': ['eimer'], '⛺': ['zelt', 'angelzelt'], '⛱️': ['schirmzelt'],
  '🪑': ['stuhl', 'campingtisch', 'tisch'], '🛒': ['bollerwagen'], '🧥': ['jacke', 'pullover'], '🥾': ['stiefel'], '👖': ['wathose', 'hose'], '🧢': ['cappy', 'mütze'],
  '🕶️': ['brille'], '🛌': ['schlafsack'], '🧦': ['socken'], '👕': ['t-shirt', 'shirt'], '🔥': ['wärmer', 'beheiz'], '🚬': ['tabak', 'zigarette'],
  '🍽️': ['speisen', 'essen', 'proviant'],
  '🍸': ['gin', 'tonic', 'cocktail'], '🥟': ['klöße', 'knödel', 'maultasche'], '🥪': ['aufschnitt', 'sandwich'], '📜': ['backpapier', 'alufolie', 'butterbrotpapier'],
  '🚽': ['wc'], '🌿': ['pesto', 'kräuter', 'basilikum', 'schnittlauch'], '🧊': ['tkp', 'tiefkühl', 'kühlbox', 'eiswürfel', 'kühlakku'], '🫧': ['reinigungstücher', 'feuchte tücher'],
  '🍹': ['eistee'], '🛂': ['reisepass', 'ausweis'], '🥃': ['likör', 'eierlikör', 'whisky', 'rum', 'wodka', 'korn', 'schnaps', 'amaretto', 'ouzo', 'tequila', 'jägermeister', 'baileys'],
  '🍲': ['bolognese', 'carbonara', 'curry', 'auflauf', 'eintopf'],
  '🪝': ['angelhaken'],
  '🪪': ['angelschein'],
  '🧤': ['handschuh'],
  '🦟': ['insektenspray', 'mückenspray'],
  '💅': ['nagelfeile', 'nagelschere'],
  '': ['fischtöter', 'kabelbinder', 'haargummi'],
};
/* Gezeichnete Icons (icons/<schlüssel>.webp): Stichwörter wie bei ICON_WORDS; bei gleich langem Treffer gewinnt das Bild */
const ICON_PNG = {
  'limo': ["limo", "sprite", "zitronenlimo"],
  'tee': ["tee", "teebeutel", "früchtetee"],
  'deo': ["deo", "deoroller", "deodorant"],
  'duschen-rasieren': ["duschen rasieren", "rasierzeug"],
  'feuchte-tuecher': ["feuchte tücher", "feuchttücher", "feuchties"],
  'handseife': ["handseife", "flüssigseife", "seife"],
  'rasierer': ["rasierer", "einwegrasierer"],
  'rasierklingen': ["rasierklingen", "klingen"],
  'zahnbuerste': ["zahnbürste"],
  'zahnpasta': ["zahnpasta", "zahncreme"],
  'backpapier': ["backpapier"],
  'badreiniger': ["badreiniger"],
  'waschmittel': ["waschmittel", "vollwaschmittel"],
  'reinigungstuecher': ["reinigungstücher"],
  'klopapier': ["klopapier", "toilettenpapier", "küchenrolle"],
  'kuechenreiniger': ["küchenreiniger", "cerankochfeld"],
  'snacks': ["salzstangen", "snacks"],
  'suesses': ["süßes", "süssigkeiten"],
  'suesses-snacks': ["süßes u. snacks", "süßes & snacks"],
  'weingummi': ["weingummi", "fruchtgummi", "gummibärchen"],
  'schokolade': ["schokolade", "schokoriegel"],
  'eis': ["eis", "nogger", "eis am stiel", "speiseeis", "schoko-nuss-eis"],
  'apfelsaft': ["apfelschorle", "apfelsaft"],
  'bier': ["bier", "pils"],
  'cola': ["cola"],
  'fanta': ["fanta", "orangenlimo"],
  'spezi': ["spezi", "mezzo mix"],
  'vanilla-coke': ["vanilla coke", "vanille cola"],
  'multivitaminsaft': ["multivitamin", "multivitaminsaft"],
  'gin': ["gin"],
  'gin-tonic': ["gin tonic"],
  'orangensaft': ["o-saft", "orangensaft"],
  'nutella': ["nutella", "nuss-nougat"],
  'aufback-aufschnitt': ["aufbackbrötchen + aufschnitt"],
  'brot': ["brot", "vollkornbrot", "bauernbrot"],
  'broetchen': ["brötchen", "aufbackbrötchen"],
  'toast': ["toast", "toastbrot"],
  'asia-suppe': ["asiatische suppe", "instantnudeln", "asia suppe"],
  'gnocchi': ["gnocchi"],
  'kloesse': ["klöße", "knödel"],
  'pesto': ["pesto"],
  'reis': ["reis", "milchreis"],
  'sossenbinder': ["soßenbinder"],
  'chips': ["chips"],
  'colakracher': ["cola-kracher", "colakracher", "colafläschchen"],
  'nachos': ["nachos", "tortilla chips"],
  'schokostreusel': ["schokostreusel", "streusel"],
  'thai-curry': ["thai-curry", "thai curry"],
  'haehnchenbrust': ["hähnchenbrust", "hähnchen"],
  'sojasauce': ["sojasauce", "sojasoße"],
  'currypaste': ["currypaste"],
  'kokosmilch': ["kokosmilch"],
  'zuckerschoten': ["zuckerschote", "grüne bohnen"],
  'karotte': ["karotte", "möhre", "möhren"],
  'bambussprossen': ["bambussprossen"],
  'speisestaerke': ["speisestärke", "stärke"],
  'zitronengras': ["zitronengras"],
  'gulasch': ["chili con carne", "gulasch", "pörkölt"],
  'putengulasch': ["gulasch von der pute", "pute", "putenschnitzel"],
  'putengulasch-schale': ["putengulasch"],
  'paprikapulver': ["paprikapulver", "paprika edelsüß", "edelsüß"],
  'pfeffer': ["pfeffer"],
  'majoran': ["majoran"],
  'kuemmel': ["kümmel"],
  'salz': ["salz"],
  'gurke': ["gurke", "salatgurke", "gewürzgurke"],
  'kartoffeln': ["kartoffel"],
  'tomaten': ["tomate", "kirschtomate"],
  'orangen': ["orange"],
  'bananen': ["banane"],
  'quark': ["quark", "frischkäse", "hüttenkäse", "kräuterquark", "fruchtquark"],
  'aufschnitt': ["aufschnitt"],
  'fleischwurst': ["fleischwurst", "lyoner"],
  'gouda-stueck': ["gouda am stück", "käse am stück"],
  'gouda-scheiben': ["gouda in scheiben", "scheibenkäse", "gouda"],
  'kaese': ["käse", "butterkäse"],
  'salami': ["salami"],
  'wuerstchen': ["würstchen", "wurst", "wiener"],
  'grillfleisch': ["grillfleisch", "grillgut"],
  'kraeuterbutter': ["kräuterbutter", "knoblauchbutter"],
  'sucuk': ["sucuk"],
  'zucchini-auflauf': ["zucchini-auflauf", "zucchiniauflauf"],
  'nudeln': ["nudeln", "penne", "fusilli", "lasagneplatten"],
  'feta': ["feta", "schafskäse"],
  'zucchini': ["zucchini"],
  'bruehe': ["gemüsebrühe", "brühwürfel", "brühe"],
  'smoothie': ["smoothie"],
  'ananas': ["ananas"],
  'apfel-gruen': ["apfel", "äpfel", "grüner apfel"],
  'babyspinat': ["babyspinat", "spinat"],
  'honig': ["honig"],
  'romanasalat': ["romana", "salat"],
  'minze': ["minze"],
  'heidelbeeren': ["heidelbeer", "blaubeer"],
  'nudelsalat': ["nudelsalat", "italienischer nudelsalat"],
  'getrocknete-tomaten': ["tomaten, getrocknet", "getrocknete tomaten"],
  'ketchup': ["ketchup", "chili-soße", "chilisoße", "chili-sauce"],
  'rucola': ["rucola"],
  'pinienkerne': ["pinienkerne"],
  'salz-pfeffer': ["salz und pfeffer", "salz & pfeffer", "salz, pfeffer"],
  'chili-gewuerz': ["cayenne", "chilipulver", "chiliflocken"],
  'nudelauflauf-lachs': ["nudelauflauf", "auflauf"],
  'lachs': ["lachs"],
  'zitronensaft': ["zitronensaft"],
  'pizza': ["pizza", "tkp", "pizza fleisch"],
  'pizzateig': ["pizzateig"],
  'paprika': ["paprika"],
  'chili': ["chili", "chilli", "peperoni"],
  'hackfleisch-schale': ["geschnetzeltes"],
  'champignons': ["champignon", "pilze"],
  'passierte-tomaten': ["passierte tomaten", "tomaten passiert"],
  'taschenwaermer': ["taschenwärmer", "handwärmer"],
  'cappy': ["cappy", "kappe", "basecap"],
  'gummistiefel': ["gummistiefel"],
  'polbrille': ["polbrille", "sonnenbrille"],
  'regenjacke': ["regenjacke"],
  'wathose': ["wathose"],
  'bolognese': ["bolognese"],
  'hackfleisch': ["hackfleisch", "hack"],
  'geschaelte-tomaten': ["geschälte tomaten", "tomaten geschält", "tomaten (dose)"],
  'tomatenmark': ["tomatenmark"],
  'suppengemuese': ["suppengemüse", "suppengrün"],
  'zwiebeln': ["zwiebel", "zwiebeln / schnittlauch"],
  'rinderbruehe': ["rinderbrühe", "rinderfond"],
  'ital-kraeuter': ["italienische kräuter", "kräuter der provence"],
  'kraeuter': ["kräuter", "basilikum"],
  'carbonara': ["carbonara"],
  'spaghetti': ["spaghetti"],
  'schinkenwuerfel': ["schinkenwürfel", "kochschinken", "schinken"],
  'parmesan': ["parmesan"],
  'eier': ["eier", "ei"],
  'sahne': ["sahne", "schlagsahne", "kochsahne", "kaffeesahne"],
  'knoblauch': ["knoblauch"],
  'oel': ["öl von den", "salatdressing", "dressing", "öl", "olivenöl", "rapsöl", "sonnenblumenöl", "pflanzenöl"],
  'wasser': ["wasser", "mineralwasser"],
  'mehl': ["mehl"],
  'creme-fraiche': ["crème fraîche", "creme fraiche"],
  'speckwuerfel': ["speckwürfel", "speck", "bacon"],
  'schmand': ["schmand"],
  'teig': ["teig (", "teig:", "flammkuchenteig", "flammkuchen-teig", "teig"],
  'creme-double': ["crème double", "creme double"],
  'oliven': ["oliven"],
  'reibekaese': ["reibekäse", "geriebener käse"],
  'flammkuchen': ["flammkuchen", "flammkuchen classic", "flammkuchen (schnell)", "flammkuchen sucuk"],
  'flammkuchen-tk': ["flammkuchen (tk)", "tk-flammkuchen"],
  'backfisch': ["backfisch"],
  'bami-goreng': ["bami goreng"],
  'chicken-nuggets': ["nuggets", "chicken nuggets"],
  'erbsen-tk': ["erbsen (tk)", "tk-erbsen", "tiefkühlerbsen"],
  'fischstaebchen': ["fischstäbchen"],
  'garnelen-tk': ["garnelen (tk)", "tk-garnelen"],
  'kroketten': ["kroketten"],
  'kuchen-tk': ["kuchen (tk)", "tk-kuchen", "torte (tk)"],
  'lasagne': ["lasagne", "lasagne (tk)"],
  'pfannengemuese': ["pfannengemüse", "tk-gemüse", "wokgemüse", "gemüsepfanne"],
  'pommes': ["pommes", "kartoffelecken", "wedges"],
  'roesti': ["rösti", "reibekuchen", "kartoffelpuffer"],
  'tk-beeren': ["tk-beeren", "tk beeren", "beerenmischung"],
  'kartoffelpueree': ["kartoffelpüree", "püree", "kartoffelbrei"],
  'kartoffelsalat': ["kartoffelsalat"],
  'milchreis': ["milchreis"],
  'eiersalat': ["eiersalat"],
  'fleischsalat': ["fleischsalat", "wurstsalat"],
  'krautsalat': ["krautsalat", "coleslaw"],
  'aprikosen': ["aprikose"],
  'birnen': ["birne"],
  'brombeeren': ["brombeere"],
  'datteln': ["dattel"],
  'erdbeeren': ["erdbeere"],
  'grapefruit': ["grapefruit"],
  'himbeeren': ["himbeere"],
  'johannisbeeren': ["johannisbeere"],
  'kirschen': ["kirsche"],
  'kiwis': ["kiwi"],
  'limetten': ["limette"],
  'mandarinen': ["mandarine"],
  'mango': ["mango"],
  'pfirsiche': ["pfirsich", "nektarine"],
  'pflaumen': ["pflaume", "zwetschge"],
  'rhabarber': ["rhabarber"],
  'weintrauben': ["weintraube"],
  'zitronen': ["zitrone"],
  'granatapfel': ["granatapfel"],
  'melone': ["melone", "wassermelone"],
  'honigmelone': ["honigmelone", "galiamelone", "cantaloupe"],
  'aubergine': ["aubergine"],
  'avocado': ["avocado"],
  'blumenkohl': ["blumenkohl"],
  'brokkoli': ["brokkoli"],
  'chinakohl': ["chinakohl"],
  'hammer': ["hammer"],
  'ladekabel-watch': ["ladekabel smartwatch", "smartwatch"],
  'akkus': ["makita", "akkupack", "werkzeugakku", "ersatzakku"],
  'powerbank': ["powerbank"],
  'aftershave': ["aftershave", "parfum", "parfüm", "eau de toilette"],
  'barttrimmer': ["barttrimmer", "haarschneider", "trimmer"],
  'headset': ["headset"],
  'haarspray': ["haarspray"],
  'kulturbeutel': ["kulturbeutel", "kulturtasche", "waschtasche"],
  'medikamente': ["medikamente", "tabletten"],
  'medizin': ["medizin", "hustensaft"],
  'schlafmaske': ["schlafmaske", "atemmaske", "cpap"],
  'turnbox': ["turnbox", "tabakbox", "zigarettenbox", "drehbox", "stopfbox"],
  'feuerzeug': ["feuerzeug"],
  'taschenmesser': ["taschenmesser"],
  'seil': ["seil", "wäscheleine", "spannseil", "abschleppseil"],
  'klebeband': ["klebeband", "panzertape", "gaffa", "tape"],
  'taschenlampe': ["taschenlampe"],
  'stirnlampe': ["stirnlampe"],
  'angelstuhl': ["angelstuhl", "campingstuhl", "klappstuhl"],
  'thermoskanne': ["thermoskanne", "thermosflasche"],
  'kuehlbox-passiv': ["kühlbox"],
  'kuehltasche': ["kühltasche"],
  'grill': ["holzkohle", "grillkohle", "grillanzünder", "kugelgrill", "einweggrill", "gasgrill", "grillrost"],
  'gaskocher': ["gaskocher", "campingkocher"],
  'gaskartusche': ["gaskartusche"],
  'zeltlampe': ["zeltlampe", "laterne", "campinglampe"],
  'grillbesteck': ["grillbesteck", "grillzange", "grillwender"],
  'erste-hilfe': ["erste-hilfe", "erste hilfe", "verbandskasten"],
  'kuechenrolle': ["küchenrolle", "küchenpapier", "haushaltsrolle"],
  'eimer': ["eimer"],
  'muellbeutel': ["müllbeutel", "müllsack", "mülltüte"],
  'werkzeugkoffer': ["werkzeugkoffer", "werkzeugkasten", "werkzeug"],
  'akkuschrauber': ["akkuschrauber", "bohrmaschine", "bohrer"],
  'gartenschlauch': ["gartenschlauch", "schlauchtrommel"],
  'batterie-aa': ["batterie", "aa", "mignon", "lr6", "aa-batterie", "aa batterie"],
  'batterie-aaa': ["aaa", "micro-batterie", "lr03", "aaa-batterie", "aaa batterie"],
  'knopfzelle': ["knopfzelle", "cr2032", "cr2025", "cr2016", "lr44"],
  'ansitz-ruten': ["ansitz-rute", "ansitzrute", "ansitz"],
  'rodpod': ["rodpod", "rod pod"],
  'futter-barbe': ["futter barbe", "barbenfutter"],
  'futter-predator': ["predator", "raubfischfutter"],
  'futter-brasse': ["brasse", "weißfisch", "brassenfutter"],
  'koefis': ["köfi", "köderfisch"],
  'maden': ["maden", "made"],
  'wuermer': ["würmer", "wurm", "tauwürmer", "mistwürmer"],
  'angelzelt': ["angelzelt", "bivvy", "karpfenzelt"],
  'sitzauflage': ["sitzauflage", "sitzkissen"],
  'bollerwagen': ["bollerwagen", "handwagen"],
  'campingtisch': ["campingtisch", "klapptisch"],
  'campingzelt': ["campingzelt", "kuppelzelt", "zelt"],
  'schirmzelt': ["schirmzelt", "angelschirm"],
  'schlafsack': ["schlafsack"],
};
function emojiFor(title) {
  const t = ' ' + title.trim().toLowerCase().replace(/\s+/g, ' ') + ' ';
  const hit = w => w.length <= 3 ? new RegExp('[^a-zäöüß]' + w + '(?![a-zäöüß]{2})').test(t) : t.includes(w);
  let best = null, len = 0;
  for (const [e, words] of Object.entries(ICON_WORDS)) for (const w of words) if (w.length > len && hit(w)) { best = e; len = w.length; }
  for (const [k, words] of Object.entries(ICON_PNG)) for (const w of words) if (w.length >= len && hit(w)) { best = { png: k }; len = w.length; }
  return best;
}
/* Gezeichnete Rubrik-Icons (icons/cat-<id mit - statt />.webp); fehlt eins, gilt das Emoji der Rubrik */
const CAT_PNG = new Set(["angeln", "angeln/camping", "angeln/geraet", "angeln/kleidung", "angeln/koeder", "baumarkt", "drogerie", "drogerie/gesundheit", "drogerie/haushalt", "drogerie/papier", "drogerie/pflege", "drogerie/waesche", "elektro", "getraenke", "getraenke/bier", "getraenke/heiss", "getraenke/soft", "getraenke/spirit", "getraenke/wasser", "getraenke/wein", "kleidung", "kleidung/kleider", "kleidung/reise", "lm", "lm/aufschnitt", "lm/backen", "lm/brot", "lm/fleisch", "lm/fruehstueck", "lm/gemuese", "lm/konserven", "lm/konserven/fertig", "lm/konserven/fisch", "lm/konserven/fleisch", "lm/konserven/gemuese", "lm/konserven/obst", "lm/konserven/sauer", "lm/kraeuter", "lm/milch", "lm/obst", "lm/og", "lm/rezepte", "lm/streich", "lm/suess", "lm/tk", "lm/vorrat", "lm/wuerzen", "sonstiges", "tabak"]);
function catIcon(c, cls = 'gi') {
  if (!c) return '';
  if (CAT_PNG.has(c.id)) return `<span class="${cls} img"><img src="icons/cat-${c.id.replace(/\//g, '-')}.webp" alt="" loading="lazy" decoding="async"></span>`;
  return c.icon ? `<span class="${cls}">${c.icon}</span>` : '';
}
/* HTML für das Icon eines Titels; fallbackCat = Rubrik-id für das blasse Ersatzsymbol (nur Punkte) */
function iconHtml(title, fallbackCat) {
  const r = SVG_RULES.find(x => x.re.test(title));
  if (r) return `<span class="ico svg" title="${esc(r.name)}">${SVG_ICONS[r.icon](/autoschl|schlüssel/i.test(title))}</span>`;
  const e = emojiFor(title);
  if (e && e.png) return `<span class="ico png"><img src="icons/${e.png}.webp" alt="" loading="lazy" decoding="async"></span>`;
  if (e) return `<span class="ico">${e}</span>`;
  /* kein passendes Icon: neutraler Platzhalter statt Rubrik-Bild (das wirkte wie ein falsches Icon) */
  return fallbackCat ? '<span class="ico none" title="noch kein eigenes Icon"></span>' : '<span class="ico"></span>';
}
