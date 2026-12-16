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
// Specifieke producten eerst (sauzen, soep, noedels), dan dier/drogist/huishouden, dan eten.
const KEYWORDS = [
  ['nonfood', /(vogelvoeder|wintervoedsel|inlegzol|hoeslaken|dekbed|kussen|deken|pyjama|sokken|\bjas\b|schoen|laars|handschoen|muts|sjaal|kleding|vogelvoer|voederautomaat|vogelpindakaas|mezenbol|krabmeubel|dierenmand|dierenmat|hondenmand|hondenjas|dierenspeelgoed|touwspeelgoed|speelgoed|lego|puzzel|kerstboom(?!koek)|kerstverlichting|kerststuk|kerstster|cipres|ciprus|nordmann|\bden in\b|kaars|servet|koekenpan|serveerpan|bestek|gereedschap|lamp\b|vuurwerk|bewaarbakjes|batterij|oplader|\bbloem(en|etjes|stuk|bol)?\b|boeket|rozen|tulp|amaryllis|\bplant\b|planten|vacu[uü]meer|broodrooster|pizza-oven|warmtemat|make-up-accessoire)/],
  ['soepen', /(airfryerspray|bakspray|pastasaus|sat[eé]saus|pindasaus|mayonaise|sausmix|dessertsaus|\bsauzen\b|\bsoep|cup-a-soup|cup a soup|ragout|bouillon)/],
  ['pasta', /(noedel|noodle|roerbaknoedels)/],
  ['huisdier', /(\b(kat|katten|hond|honden)\b|kattenvoer|hondenvoer|kattensnack|hondensnack|whiskas|pedigree|felix|sheba|cesar|catisfactions|smuldier|vitakraft|dierenvoer|kattengrit)/],
  ['baby', /\b(luier|luiers|pampers|billendoekjes|olvarit|nutrilon|waterwipes)/],
  ['drogisterij', /(haarmousse|stylingmousse|effectspray|haarspray|haarlak|shampoo|douche|deodorant|\bdeo|tandpasta|tandenborstel|scheer|gillette|nivea|\bdove\b|\baxe\b|odorex|vitamine|lucovitaal|zonnebrand|maandverband|\balways\b|libresse|haarverzorging|styling|bodylotion|lichaamsverzorging|handzeep|make-up|parfum|oral-b|prodent|zendium|andr[eé]lon|neusinhaler|xxl nutrition|protein ?bar|eiwitshake|cr[eè]me\b)/],
  ['huishouden', /(braadwikkel|bak en braad wikkel|geurparels|wasparfum|wasmiddel|wasverzachter|vaatwas|afwas|toiletpapier|keukenpapier|keukenrol|schoonmaak|allesreiniger|glorix|\bariel\b|robijn|dreft|lenor|vuilniszak|reiniger|\bpage\b|edet|tempo|tissues|zakdoek|\bsun\b|finish|wc[- ]?eend|\bwc\b|toiletblok|luchtverfrisser|glade|ambipur|aluminiumfolie|vershoudfolie|bakpapier|\bajax\b|witte reus|fleuril)/],
  ['alcohol', /\b(kordaat|hard iced tea|blanco|tinto|rosado|touraine|bordeaux|ripasso|chablis|cr[eé]mant|c[oô]tes du|valpolicella|chianti|montepulciano|glenlivet|glenfiddich|scotch|single malt|j[aä]germeister|grand marnier|cointreau|baileys|amaretto|disaronno|limoncello|bier|pils|pilsener|wijn|wijnen|cava|prosecco|champagne|whisky|whiskey|wodka|vodka|rum|gin|likeur|port|cider|heineken|hertog jan|grolsch|amstel|jupiler|leffe|la chouffe|karmeliet|stella artois|birra moretti|desperados|corona|aperitief|aperitieven|sangria|gl[uü]hwein|tripel|weizen|ros[ée]wijn|ros[ée] wijn|amarone|sauternes|blanquette|hard lemonade|hard seltzer)\b|cabernet|merlot|chardonnay|sauvignon|carmen[eè]re|viognier|rioja|shiraz|malbec|riesling|tempranillo|primitivo|veltliner|smirnoff|johnny walker|bacardi|jameson|jack daniel/],
  ['frisdrank', /(\bcola\b|coca-cola|pepsi|fanta|sprite|7up|frisdrank|limonade|lemonade|(?<!op )siroop|ice ?tea|\bsap\b|sappen|jus d'orange|smoothie|\bwater\b|\bspa\b|chaudfontaine|red bull|energy ?drink|tonic|ginger ale|schweppes|royal club|fernandes|ranja|dr\.? pepper|oasis|vitaminwater|appelsap|appelsientje|sinaasappelsap|kinderchampagne|cranberrydrink|\w*drink\b|dubbeldrank|innocent|rivella)/],
  ['koffie', /(simon levelt|kanis|jacobs|koffie|espresso|cappuccino|nespresso|senseo|dolce gusto|\bthee\b|pickwick|westminster|douwe egberts|lavazza|segafredo|l'or\b|koffiecups|koffiepads|koffiebonen|koffiecapsules|chai)/],
  ['vega', /(vegetari|vegan|plantaardig|vivera|garden gourmet|\btofu\b|tempeh|valess|beyond meat|vleesvervanger|my vay)/],
  ['diepvries', /(ovensnack|diepvries|\bijs\b|ijsjes|ijsrepen|ijstaart|magnum|ben & jerry|\bola\b|viennetta|\bfrites\b|kroket|loempia|vissticks|little moons|tr[uü]fr[uü])/],
  ['vleeswaren', /(\bham\b|salami|cervelaat|rookvlees|filet americain|leverworst|boterhamworst|achterham|beenham|yorkham|casselerib|carpaccio|vleeswaren|chorizo|prosciutto|coburger|broodsalade|jam[oó]n|serrano|ib[eé]rico|pat[eé]\b|ossenworst|kipfilet of ham)/],
  ['vis', /(\bvis\b|zalm|tonijn|kabeljauw|pangasius|garnalen|mosselen|haring|makreel|forel|scampi|tilapia|kibbeling|lekkerbek|sardine|rio mare|john west|zeevruchten|roerbakvis|visfilet|seafood)/],
  ['vlees', /(tartaar|tartare|vlees|\bkip|kippen|gehakt|biefstuk|steak|ribeye|entrecote|schnitzel|varken|\brund|runder|\blam\b|lamsvlees|lamskotelet|worst|worsten|hamburger|spare ?ribs|karbonade|shoarma|gyros|cordon|ossenhaas|rollade|kalkoen|\beend\b|eendenborst|canard|\bspek|katenspek|sat[ée](?!saus)|burger|tournedos|stoofvlees|riblappen|sukade|hamlap|speklap|saucijs|kippenbout)/],
  ['kaas', /((?<!pinda)kaas|goudse|monchou|gouda|\bbrie\b|camembert|mozzarella|parmezaan|parmigiano|\bfeta\b|old amsterdam|milner|leerdammer|boursin|philadelphia|geitenkaas|maaslander|raclette)/],
  ['ontbijt', /(marmelade|nesquik|pindakaas|hagelslag|\bjam(\s|$)|chocoladepasta|nutella|muesli|granola|cornflakes|ontbijtgranen|havermout|honing|broodbeleg|cruesli|compote|cracotte|liga)/],
  ['borrel', /(chips|lay's|doritos|pringles|nootjes|\bnoten\b|pinda's|cashew|borrel|bitterbal|toastjes|crackers|olijven|tapas|nacho|popcorn|zoutjes|hapjes|duyvis|bruschetta|tyrrells|grissini)/],
  ['snoep', /(d[eé]lice collection|makron|chocola|snoep|\bdrop\b|(?<!pannen)koek|biscuit|speculaas|speculoos|stroopwafel|\bcake\b|taart|haribo|m&m|maltesers|twix|\bmars\b|snickers|kitkat|tony'?s|verkade|milka|oreo|bonbon|kerstkrans|marshmallow|pepernoot|kruidnoot|tussendoor|\breep\b|mango-plakjes|chocolade|celebrations)/],
  ['zuivel', /(halvamel|goudband|margarine|mousse|\bmelk|yoghurt|kwark|vla\b|boter\b|\broom\b|slagroom|eieren|\bei\b|optimel|danone|alpro|skyr|karnemelk|dessert|pudding|campina|langlekker|becel|blue band|halvarine|ehrmann|mona|lurpak|melkunie)/],
  ['maaltijden', /(crosta mollica|maaltijd|salade|pok[ée]|ovenschotel|dagschotel|lasagne|stamppot|\bbowl|kant-en-klaar|rauwkost|easy eats|bapao|\bnasi\b|\bbami\b|rendang|curry|pizza|pancake|pannenkoek|quiche|wrap|wereldgerecht|stoofpot|gratin)/],
  ['pasta', /(pasta|spaghetti|penne|macaroni|fusilli|\brijst|\bmie\b|couscous|wereldkeuken|tortilla|\btaco|santa maria|honig|conimex|grand'?italia|riso|tilda|basmati|mix voor|de cecco|barilla|faja lobi)/],
  ['soepen', /(\bsaus|\bolie\b|olijfolie|azijn|kruiden|unox|knorr|heinz|calv[ée]|maggi|smaakmaker|ketchup|conserven|tomatenblokjes|passata|pesto|dressing|vinaigrette|truffel|go-tan|vanille|silvo|euroma|olijfoliespray)/],
  ['bakkerij', /(schuimrol|stollen|brood|stokbrood|bolletjes|croissant|pistolet|beschuit|krentenbol|baguette|ciabatta|flappen|muffin|donut|sterbroodjes|bakmix|tompouce|appelflap|oliebol|feeststol|\bstol\b|puntjes|kaneelbroodje|gebak)/],
  ['groente', /(groente|aardappel|verse friet|krieltjes|tomaat|tomaatjes|tomaten|komkommer|paprika|\bui\b|uien|wortel|\bpeen\b|prei|broccoli|bloemkool|spinazie|\bsla\b|rucola|andijvie|boerenkool|spruit|witlof|champignon|courgette|aubergine|bieten|asperge|sperziebonen|knoflook|pompoen|ma[iï]s|kool\b|hutspot|zuurkool|pijnboompit)/],
  ['fruit', /((?<!aard)appel|\bpeer|peren|banaan|bananen|sinaasappel|mandarijn|clementine|druif|druiven|aardbei|framboos|frambozen|bessen|kiwi|mango|ananas|meloen|grapefruit|citroen|limoen|granaatappel|fruit|perzik|perziken|pruim|vijg|dadel|cranberr|avocado|lychee|kaki|abrikoz|kersen)/],
];

// Afdelingen per winkel → categorie (op de genormaliseerde afdelingsnaam: kleine letters, zonder komma's).
// 'keyword' = afdeling zegt niets, laat de productnaam beslissen.
const SECTION_RULES = [
  [/^gratis bezorging/, 'skip'],                 // PLUS: alleen online bezorgacties
  [/^groente aardappelen|^fruit/, null],         // AH: zie hieronder via trefwoord + standaard
  [/^(aardappelen )?groente(n)? (en )?(aardappelen )?(en )?fruit|^aardappelen groente(n)? (en )?fruit/, 'groente|fruit'],
  [/^groente aardappelen/, 'groente'],
  [/^fruit/, 'fruit'],
  [/^maaltijden|^verse maaltijden|^klaar in/, 'maaltijden'],
  [/^vlees vis en vega/, 'vlees|vis|vega|vleeswaren'],
  [/^vlees( kip)?$/, 'vlees|vleeswaren'],
  [/^vis$/, 'vis'],
  [/^vegetarisch|^vleesvervangers/, 'vega'],
  [/^vleeswaren/, 'vleeswaren'],
  [/^kaas$/, 'kaas'],
  [/^zuivel/, 'zuivel'],
  [/^bakkerij|^brood gebak/, 'bakkerij'],
  [/^borrel/, 'borrel'],
  [/^pasta rijst/, 'pasta'],
  [/^soepen|^sauzen soepen/, 'soepen|vlees'],
  [/^koek snoep/, 'snoep'],
  [/^ontbijtgranen|^broodbeleg/, 'ontbijt'],
  [/^diepvries/, 'diepvries'],
  [/^koffie thee/, 'koffie'],
  [/^frisdrank/, 'frisdrank'],
  [/^bier|^wijn|^gall & gall|veel bieren/, 'alcohol'],
  [/^drogisterij|^gezondheid|^etos/, 'drogisterij|huishouden'],
  [/^huishouden en dieren/, 'huishouden|huisdier'],
  [/^huishouden/, 'huishouden'],
  [/^baby/, 'baby'],
  [/^huisdier/, 'huisdier'],
  [/^koken tafelen|^koken non-food|^bloemen|^kleding|^slaapkamer|^vogel|^pyjama|^wonen|^tuin|^klussen|^gereedschap|^speelgoed|^sport|^decoratie|^kerstdecoratie|^textiel|^badkamer|^elektr|^multimedia|^outdoor|^ski|^wintersport|^mode|^keuken & huishouden|^fiets|^auto/, 'nonfood'],
];

// Lidl geeft een categoriepad mee, bijv. "Werelden van nood/Eten en dichtbij voedsel/Groenten & fruit/Fruit"
const LIDL_PATH_RULES = [
  [/groenten & fruit\/fruit/, 'fruit'],
  [/groenten & fruit/, 'groente|fruit'],
  [/bakkerij/, 'bakkerij'],
  [/bier|wijn|sterke drank|alcohol/, 'alcohol'],
  [/frisdrank|sappen|water/, 'frisdrank'],
  [/koffie|thee/, 'koffie'],
  [/diepvries/, 'diepvries'],
  [/kaas, zuivel.*\/kaas/, 'kaas'],
  [/kaas, zuivel/, 'zuivel|kaas'],
  [/snoep & snacks\/(chips|noten|zoutjes)/, 'borrel'],
  [/snoep & snacks/, 'snoep|borrel'],
  [/vis & zeevruchten/, 'vis'],
  [/vlees & gevogelte\/worst & vleeswaren/, 'vleeswaren|vlees'],
  [/vlees & gevogelte/, 'vlees|vleeswaren'],
  [/vegetarisch|vegan/, 'vega'],
  [/kant-en-klaar|maaltijd/, 'maaltijden'],
  [/ontbijt|broodbeleg/, 'ontbijt'],
  [/drogist|verzorging|gezondheid/, 'drogisterij'],
  [/huishoud|schoonmaak|reiniging/, 'huishouden'],
  [/baby/, 'baby'],
  [/bloemen & planten/, 'nonfood'],
];

const norm = (s) => (s || '').toLowerCase().normalize('NFC').trim();
const normSection = (s) => norm(s).replace(/[,!]/g, '').replace(/\s+/g, ' ');

function rawKeyword(t) {
  for (const [cat, re] of KEYWORDS) if (re.test(t)) return cat;
  return null;
}

// Wat er vóór "met" staat is het product; erna is een toevoeging ("shoarma met paprika", "thee met kaneel").
const head = (t) => t.split(/\s(?:met|with)\s/)[0];

// Productsoorten die altijd voorgaan, ongeacht afdeling of andere woorden.
const OVERRIDES = [
  [/hard (iced )?(tea|seltzer|lemonade)/, 'alcohol'],
  [/ijsthee|ice ?tea|iced tea/, 'frisdrank'],
  // AH-stijl: verse sappen, shots en smoothies horen bij Fruit, verse sappen; houdbare sappen bij Frisdrank.
  [/groenteshot|gembershot|fruitshot|\bshots?\b|smoothie|vers geperst|versgeperst|vers sap|verse sap|\bvers\b.*\bsap\b/, 'fruit'],
  [/verspakket|maaltijdpakket|maaltijdbox|kookpakket/, 'maaltijden'], // verspakketten staan bij de winkels soms bij groente
];
export function override(title) {
  const t = norm(title);
  for (const [re, cat] of OVERRIDES) if (re.test(t)) return cat;
  return null;
}

export function byKeyword(title) {
  const t = norm(title);
  return rawKeyword(head(t)) || rawKeyword(t);
}

// Bij "X met Y" mag het hoofdproduct X de afdeling overrulen als het duidelijk iets anders is.
const STRONG = new Set(['vlees', 'vis', 'vega', 'vleeswaren', 'kaas', 'alcohol', 'frisdrank', 'koffie', 'huisdier', 'drogisterij', 'huishouden', 'zuivel', 'snoep', 'bakkerij']);
export function headOverride(title) {
  const t = norm(title);
  if (!/\s(met|with)\s/.test(t)) return null;
  const kw = rawKeyword(head(t));
  return kw && STRONG.has(kw) ? kw : null;
}

// Dierenafdeling: alleen voer en snacks zijn "eten"; manden, speelgoed en jasjes zijn non-food.
const PET_FOOD = /(voer|snack|brok|kauw|pouch|maaltijd|whiskas|pedigree|felix|sheba|cesar|catisfactions|smuldier|vitakraft|paté|gelei|dentastix)/;

/** Kies uit toegestane categorieën ("a|b|c") via trefwoord, anders de eerste. */
function pick(options, title) {
  const opts = options.split('|');
  const kw = byKeyword(title);
  return opts.includes(kw) ? kw : opts[0];
}

export function categorize({ store, title, section }) {
  const ov = override(title);
  if (ov) return ov;
  let sec = normSection(section);
  let cat = null;

  if (store === 'lidl' && sec.includes('/')) {
    sec = norm(section); // Lidl-paden bevatten komma's die in de regels staan
    // Pad zonder voedings- of huishoudcategorie = non-food (speelgoed, kleding, gereedschap, enz.)
    if (!/eten|voedsel|drank|voeding|reiniging|verzorging/.test(sec)) return 'nonfood';
    for (const [re, c] of LIDL_PATH_RULES) if (re.test(sec)) { cat = pick(c, title); break; }
    if (!cat && /dierbenodigdheden/.test(sec)) cat = PET_FOOD.test(norm(title)) ? 'huisdier' : null;
  } else {
    for (const [re, c] of SECTION_RULES) {
      if (!c || !re.test(sec)) continue;
      if (c === 'skip') return 'nonfood';
      cat = pick(c, title);
      break;
    }
  }
  // Duidelijk non-food in de productnaam gaat altijd voor (bijv. inlegzolen in een actiehoek).
  const kw = byKeyword(title);
  if (kw === 'nonfood') return 'nonfood';
  if (!cat) cat = kw || 'overig';
  const ho = headOverride(title);
  if (ho && ho !== cat && cat !== 'nonfood') cat = ho;
  if (cat === 'huisdier' && !PET_FOOD.test(norm(title))) return 'nonfood';
  return cat;
}
