// Categorie-indeling naar voorbeeld van de AH Bonus-pagina.
// Elke supermarkt heeft eigen afdelingen; die vertalen we hier naar één vaste lijst.

export const CATEGORIES = [
  { id: 'groente', naam: 'Groente, aardappelen', icon: '🥦' },
  { id: 'fruit', naam: 'Fruit, verse sappen', icon: '🍎' },
  { id: 'maaltijden', naam: 'Maaltijden, salades', icon: '🥗' },
  { id: 'vlees', naam: 'Vlees', icon: '🥩' },
  { id: 'vis', naam: 'Vis', icon: '🐟' },
  { id: 'vega', naam: 'Vegetarisch, vegan en plantaardig', icon: '🌱' },
  { id: 'vleeswaren', naam: 'Vleeswaren', icon: '🥓' },
  { id: 'kaas', naam: 'Kaas', icon: '🧀' },
  { id: 'zuivel', naam: 'Zuivel, eieren', icon: '🥛' },
  { id: 'bakkerij', naam: 'Bakkerij', icon: '🥖' },
  { id: 'borrel', naam: 'Borrel, chips, snacks', icon: '🥨' },
  { id: 'pasta', naam: 'Pasta, rijst, wereldkeuken', icon: '🍝' },
  { id: 'soepen', naam: 'Soepen, sauzen, kruiden, olie', icon: '🥫' },
  { id: 'snoep', naam: 'Koek, snoep, chocolade', icon: '🍫' },
  { id: 'ontbijt', naam: 'Ontbijtgranen, beleg', icon: '🥣' },
  { id: 'diepvries', naam: 'Diepvries', icon: '🧊' },
  { id: 'koffie', naam: 'Koffie, thee', icon: '☕' },
  { id: 'frisdrank', naam: 'Frisdrank, sappen, water', icon: '🥤' },
  { id: 'alcohol', naam: 'Bier, wijn, aperitieven', icon: '🍷' },
  { id: 'drogisterij', naam: 'Drogisterij, gezondheid', icon: '🧴' },
  { id: 'huishouden', naam: 'Huishouden', icon: '🧽' },
  { id: 'baby', naam: 'Baby en kind', icon: '🍼' },
  { id: 'huisdier', naam: 'Huisdier', icon: '🐾' },
  { id: 'nonfood', naam: 'Non-food, bloemen, overig', icon: '🎁' },
];

// Trefwoorden op productnaam. Volgorde is belangrijk: de eerste treffer wint.
const KEYWORDS = [
  ['huisdier', /\b(kat|katten|hond|honden|kattenvoer|hondenvoer|whiskas|pedigree|felix|sheba|catisfactions|smuldier|dierenvoer|kattenbak|kattengrit|hondensnack)/],
  ['baby', /\b(luier|luiers|pampers|baby|billendoekjes|olvarit|nutrilon|waterwipes)/],
  ['drogisterij', /(shampoo|douche|deo|tandpasta|tandenborstel|scheer|gillette|nivea|\bdove\b|\baxe\b|odorex|vitamine|lucovitaal|zonnebrand|maandverband|\balways\b|haarverzorging|styling|bodylotion|handzeep|make-up|parfum|oral-b|xxl nutrition|protein ?bar|eiwitshake)/],
  ['huishouden', /(wasmiddel|wasverzachter|vaatwas|afwas|toiletpapier|keukenpapier|keukenrol|schoonmaak|allesreiniger|glorix|\bariel\b|robijn|dreft|vuilniszak|reiniger|\bpage\b|edet|tissues|zakdoekjes|\bsun\b|wc-blok|luchtverfrisser|glade|aluminiumfolie|vershoudfolie|bakpapier)/],
  ['alcohol', /\b(bier|pils|pilsener|wijn|wijnen|cava|prosecco|champagne|whisky|wodka|vodka|rum|gin|likeur|port|cider|heineken|hertog jan|grolsch|amstel|jupiler|leffe|la chouffe|stella artois|birra moretti|aperitief|aperitieven|sangria|gl[uü]hwein|tripel|weizen|ros[ée])\b|cabernet|merlot|chardonnay|sauvignon|carmen[eè]re|viognier|rioja|shiraz|malbec|riesling|tempranillo|primitivo/],
  ['frisdrank', /(\bcola|coca-cola|pepsi|fanta|sprite|7up|frisdrank|limonade|siroop|ice ?tea|\bsap\b|sappen|jus d'orange|smoothie|\bwater\b|\bspa\b|chaudfontaine|red bull|energy ?drink|tonic|schweppes|royal club|fernandes|ranja|dr\.? pepper|oasis|vitaminwater|appelsap|sinaasappelsap)/],
  ['koffie', /(koffie|espresso|cappuccino|nespresso|senseo|dolce gusto|\bthee\b|pickwick|douwe egberts|lavazza|segafredo|l'or\b|koffiecups|koffiepads|koffiebonen|chai)/],
  ['vega', /(vegetari|vegan|plantaardig|vivera|garden gourmet|\btofu\b|tempeh|oatly|valess|beyond meat|vleesvervanger)/],
  ['diepvries', /(diepvries|\bijs\b|ijsjes|ijsrepen|magnum|ben & jerry|\bola\b|frites|friet|kroket|loempia|vissticks|little moons|tr[uü]fr[uü])/],
  ['borrel', /(chips|lay's|doritos|pringles|nootjes|\bnoten\b|pinda's|cashew|borrel|bitterbal|toastjes|crackers|olijven|tapas|nacho|popcorn|zoutjes|hapjes|duyvis|bruschetta)/],
  ['snoep', /(chocola|snoep|\bdrop\b|koek|biscuit|speculaas|stroopwafel|\bcake\b|taart|haribo|m&m|twix|\bmars\b|snickers|kitkat|tony'?s|verkade|milka|oreo|bonbon|kerstkrans|kerststol|letter|pepernoot|kruidnoot|tussendoor|\breep\b|mango-plakjes|chocolade kerstman)/],
  ['ontbijt', /(pindakaas|hagelslag|\bjam\b|chocoladepasta|nutella|muesli|granola|cornflakes|ontbijtgranen|havermout|honing|beleg|cruesli|compote)/],
  ['kaas', /(kaas|gouda|\bbrie\b|camembert|mozzarella|parmezaan|parmigiano|\bfeta\b|old amsterdam|milner|leerdammer|boursin|philadelphia|geitenkaas|maaslander|raclette(?![- ]?spek))/],
  ['vleeswaren', /(\bham\b|salami|cervelaat|rookvlees|filet americain|leverworst|boterhamworst|achterham|beenham|yorkham|casselerib|carpaccio|vleeswaren|chorizo|prosciutto|coburger|broodsalade)/],
  ['vis', /(\bvis\b|zalm|tonijn|kabeljauw|pangasius|garnalen|mosselen|haring|makreel|forel|scampi|tilapia|kibbeling|lekkerbek|sardine|rio mare|john west|zeevruchten|roerbakvis|visfilet)/],
  ['vlees', /(vlees|\bkip\b|kipfilet|kippen|kipschnitzel|gehakt|biefstuk|steak|schnitzel|varken|\brund|\blam\b|lams|worst|hamburger|spare ?ribs|karbonade|shoarma|gyros|cordon|ossenhaas|rollade|kalkoen|\beend|canard|\bspek|sat[ée]|burger|tournedos|stoofvlees|riblappen)/],
  ['zuivel', /(\bmelk|yoghurt|kwark|\bvla\b|boter\b|\broom\b|slagroom|eieren|\bei\b|optimel|danone|alpro|skyr|karnemelk|dessert|pudding|campina|langlekker|becel|blue band|ehrmann|mona)/],
  ['maaltijden', /(maaltijd|salade|pok[ée]|ovenschotel|lasagne|stamppot|\bbowl|kant-en-klaar|rauwkost|easy eats|bapao|\bnasi\b|\bbami\b|rendang|curry|pizza|pancake|pannenkoek|quiche|wrap)/],
  ['pasta', /(pasta|spaghetti|penne|macaroni|fusilli|\brijst|noodles|\bmie\b|couscous|wereldkeuken|tortilla|\btaco|santa maria|honig|conimex|grand'?italia|riso|tilda|basmati|mix voor|de cecco|barilla)/],
  ['soepen', /(soep|\bsaus|sauzen|ketchup|mayonaise|mayo\b|mosterd|\bolie\b|olijfolie|azijn|kruiden|bouillon|unox|knorr|heinz|calv[ée]|smaakmaker|conserven|tomatenblokjes|passata|pesto|dressing|vinaigrette|truffel|go-tan|maggi)/],
  ['bakkerij', /(brood|stokbrood|bolletjes|croissant|pistolet|beschuit|krentenbol|baguette|ciabatta|flappen|muffin|donut|sterbroodjes|bakmix|tompouce|appelflap|oliebol)/],
  ['fruit', /((?<!aard)appel|\bpeer|peren|banaan|bananen|sinaasappel|mandarijn|clementine|druif|druiven|aardbei|framboos|frambozen|bessen|kiwi|mango|ananas|meloen|grapefruit|citroen|limoen|granaatappel|fruit|perzik|pruim|vijg|dadel|cranberr)/],
  ['groente', /(groente|aardappel|krieltjes|tomaat|tomaten|komkommer|paprika|\bui\b|uien|wortel|\bpeen\b|prei|broccoli|bloemkool|spinazie|\bsla\b|andijvie|boerenkool|spruit|witlof|champignon|courgette|aubergine|bieten|asperge|sperziebonen|knoflook|pompoen|ma[iï]s|avocado|hak\b)/],
  ['nonfood', /(bloem|rozen|tulp|plant|kerstboom|kaars|servet|koekenpan|bestek|speelgoed|sokken|pyjama|\bjas\b|schoen|gereedschap|\blamp|vuurwerk|bewaarbakjes|batterij|oplader|wintersport|vogel|slaap|kussen|deken)/],
];

// Afdelingsnamen per winkel → categorie. Matcht op begin van de (kleine letters) afdelingsnaam.
const SECTION_RULES = [
  // AH (namen staan al in AH-stijl)
  [/^groente, aardappelen/, 'groente'],
  [/^fruit/, 'fruit'],
  [/^maaltijden|^verse maaltijden/, 'maaltijden'],
  [/^vlees(, kip)?$/, 'vlees'],
  [/^vis$/, 'vis'],
  [/^vegetarisch|^vleesvervangers/, 'vega'],
  [/^vleeswaren/, 'vleeswaren'],
  [/^kaas$/, 'kaas'],
  [/^zuivel/, 'zuivel'],
  [/^bakkerij|^brood, gebak/, 'bakkerij'],
  [/^borrel/, 'borrel'],
  [/^pasta, rijst/, 'pasta'],
  [/^soepen|^sauzen, soepen/, 'soepen'],
  [/^koek, snoep/, 'snoep'],
  [/^ontbijtgranen|^broodbeleg/, 'ontbijt'],
  [/^diepvries/, 'diepvries'],
  [/^koffie, thee/, 'koffie'],
  [/^frisdrank/, 'frisdrank'],
  [/^bier|^wijn|^gall & gall/, 'alcohol'],
  [/^drogisterij|^gezondheid|^etos/, 'drogisterij'],
  [/^huishouden/, 'huishouden'],
  [/^baby/, 'baby'],
  [/^huisdier/, 'huisdier'],
  [/^koken, tafelen|^koken, non-food|^bloemen/, 'nonfood'],
  // PLUS: gecombineerde afdeling → trefwoorden bepalen groente of fruit
  [/^aardappelen, groente, fruit/, 'groente|fruit'],
];

// Lidl geeft een categoriepad mee, bijv. "Werelden van nood/Eten en dichtbij voedsel/Groenten & fruit/Fruit"
const LIDL_PATH_RULES = [
  [/groenten & fruit\/fruit/, 'fruit'],
  [/groenten & fruit/, 'groente'],
  [/bakkerij/, 'bakkerij'],
  [/bier|wijn|sterke drank|alcohol/, 'alcohol'],
  [/frisdrank|sappen|water/, 'frisdrank'],
  [/koffie|thee/, 'koffie'],
  [/diepvries/, 'diepvries'],
  [/dierbenodigdheden|huisdier/, 'huisdier'],
  [/kaas, zuivel.*\/kaas/, 'kaas'],
  [/kaas, zuivel/, 'zuivel'],
  [/snoep & snacks\/(chips|noten|zoutjes)/, 'borrel'],
  [/snoep & snacks/, 'snoep'],
  [/vis & zeevruchten/, 'vis'],
  [/vlees & gevogelte\/worst & vleeswaren/, 'vleeswaren'],
  [/vlees & gevogelte/, 'vlees'],
  [/vegetarisch|vegan/, 'vega'],
  [/kant-en-klaar|maaltijd/, 'maaltijden'],
  [/ontbijt|broodbeleg/, 'ontbijt'],
  [/drogist|verzorging|gezondheid/, 'drogisterij'],
  [/huishoud|schoonmaak|was/, 'huishouden'],
  [/baby/, 'baby'],
  [/bloemen & planten/, 'nonfood'],
];

const norm = (s) => (s || '').toLowerCase().normalize('NFC').trim();

function byKeyword(title) {
  const t = norm(title);
  for (const [cat, re] of KEYWORDS) if (re.test(t)) return cat;
  return null;
}

export function categorize({ store, title, section }) {
  const sec = norm(section);
  if (store === 'lidl' && sec.includes('/')) {
    // Pad zonder voedingscategorie = non-food (speelgoed, kleding, gereedschap, enz.)
    if (!/eten|voedsel|drank|voeding|reiniging|verzorging/.test(sec)) return 'nonfood';
    for (const [re, cat] of LIDL_PATH_RULES) if (re.test(sec)) return cat;
  }
  for (const [re, cat] of SECTION_RULES) {
    if (re.test(sec)) {
      if (cat.includes('|')) {
        const kw = byKeyword(title);
        const opts = cat.split('|');
        return opts.includes(kw) ? kw : opts[0];
      }
      return cat;
    }
  }
  return byKeyword(`${title} ${section || ''}`) || 'nonfood';
}
