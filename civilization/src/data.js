// Static game data: terrain, resources, units, buildings, technologies, edicts, peoples.
// Everything here is plain data so the rules engine can also run headless (see tools/sim.js).

var TILE = 32;
var MAX_TURNS = 300;

var TERRAIN = {
  ocean:     { name: 'Duboka Drava',       food: 1, prod: 0, gold: 1, move: 99, def: 0,    water: true, color: 0x1b4a85 },
  coast:     { name: 'Dravski plićak',     food: 2, prod: 0, gold: 1, move: 99, def: 0,    water: true, color: 0x2e78b8 },
  grass:     { name: 'Livada',             food: 2, prod: 0, gold: 0, move: 1,  def: 0,    color: 0x5c9e3c },
  plains:    { name: 'Polje',              food: 1, prod: 1, gold: 0, move: 1,  def: 0,    color: 0xa9a24c },
  desert:    { name: 'Đurđevački pijesci', food: 0, prod: 1, gold: 0, move: 1,  def: 0,    color: 0xdcc47e },
  tundra:    { name: 'Pustara',            food: 1, prod: 0, gold: 0, move: 1,  def: 0,    color: 0x93a093 },
  snow:      { name: 'Snježno polje',      food: 0, prod: 0, gold: 0, move: 1,  def: 0,    color: 0xe8eef2 },
  forest:    { name: 'Repaška šuma',       food: 1, prod: 2, gold: 0, move: 2,  def: 0.25, color: 0x2f6a2c },
  hills:     { name: 'Bilogorski brijeg',  food: 1, prod: 1, gold: 0, move: 2,  def: 0.5,  color: 0x8f804f },
  mountains: { name: 'Kalničke stijene',   food: 0, prod: 1, gold: 0, move: 3,  def: 1.0,  noCity: true, color: 0x7a736c },
};

// kind: food (counts for food variety), luxury (+1 happiness everywhere when connected),
// strategic (yields a stockpiled good). A resource is "connected" when its improvement is built
// and the tile lies inside your borders.
var RESOURCES = {
  wheat:  { name: 'Pšenica',       icon: '🌾', on: ['grass', 'plains'],              food: 2, imp: 'farm',    kind: 'food' },
  cattle: { name: 'Goveda',        icon: '🐄', on: ['grass', 'plains'],              food: 1, prod: 1, imp: 'pasture', kind: 'food' },
  fish:   { name: 'Riba',          icon: '🐟', on: ['coast'],                        food: 2, imp: null,      kind: 'food' },
  horses: { name: 'Konji',         icon: '🐎', on: ['plains', 'grass', 'tundra'],    prod: 1, imp: 'pasture', kind: 'strategic', good: 'horses', amount: 1 },
  iron:   { name: 'Željezo',       icon: '🔩', on: ['hills', 'mountains', 'desert'], prod: 1, imp: 'mine',    kind: 'strategic', good: 'iron', amount: 3 },
  stone:  { name: 'Kamen',         icon: '🪨', on: ['hills', 'plains', 'desert'],    prod: 1, imp: 'quarry',  kind: 'strategic', good: 'stone', amount: 2 },
  gold:   { name: 'Zlato',         icon: '💰', on: ['hills', 'desert', 'mountains'], gold: 3, imp: 'mine',    kind: 'luxury' },
  gems:   { name: 'Drago kamenje', icon: '💎', on: ['hills', 'forest', 'mountains'], gold: 2, imp: 'mine',    kind: 'luxury' },
  wine:   { name: 'Vino',          icon: '🍇', on: ['grass', 'plains', 'hills'],     gold: 2, imp: 'farm',    kind: 'luxury' },
  spices: { name: 'Paprika',       icon: '🌶️', on: ['grass', 'forest'],             gold: 2, food: 1, imp: 'farm', kind: 'luxury' },
  furs:   { name: 'Krzno',         icon: '🦊', on: ['forest', 'tundra'],             gold: 2, imp: 'lumber',  kind: 'luxury' },
};

var GOODS = {
  wood:   { name: 'Drvo',    icon: '🪵', price: 2 },
  stone:  { name: 'Kamen',   icon: '🪨', price: 3 },
  iron:   { name: 'Željezo', icon: '🔩', price: 4 },
  horses: { name: 'Konji',   icon: '🐎', price: 4 },
};

var IMPROVEMENTS = {
  farm:    { name: 'Njiva',     turns: 4, on: ['grass', 'plains', 'desert', 'tundra'], tech: null },
  mine:    { name: 'Rudnik',    turns: 5, on: ['hills'], tech: null },
  lumber:  { name: 'Sječa',     turns: 4, on: ['forest'], tech: null },
  quarry:  { name: 'Kamenolom', turns: 5, on: ['hills'], tech: 'masonry' },
  pasture: { name: 'Pašnjak',   turns: 4, on: [], tech: 'horseback' },
  road:    { name: 'Cesta',     turns: 2, on: null, tech: null },
};

// acc is the accusative, for use in sentences; every name is masculine because the messages rely on it.
// atk/def/moves. Goods are consumed when the unit is finished.
var UNITS = {
  settler:   { name: 'Naseljenik', acc: 'naseljenika',   icon: '🏕️', cost: 30,  atk: 0,  def: 1,  moves: 1, civilian: true, settler: true },
  worker:    { name: 'Radnik', acc: 'radnika',           icon: '⛏️', cost: 20,  atk: 0,  def: 0,  moves: 1, civilian: true, worker: true },
  scout:     { name: 'Izviđač', acc: 'izviđača',         icon: '🔭', cost: 12,  atk: 0,  def: 1,  moves: 2, civilian: true, sight: 2 },
  warrior:   { name: 'Ratnik', acc: 'ratnika',           icon: '🪓', cost: 10,  atk: 1,  def: 1,  moves: 1, obs: 'swordsman' },
  archer:    { name: 'Strijelac', acc: 'strijelca',      icon: '🏹', cost: 25,  atk: 3,  def: 2,  moves: 1, tech: 'archery', obs: 'musketman', goods: { wood: 3 } },
  spearman:  { name: 'Kopljanik', acc: 'kopljanika',     icon: '🔱', cost: 20,  atk: 1,  def: 2,  moves: 1, tech: 'bronze', antiMounted: true, obs: 'pikeman' },
  horseman:  { name: 'Konjanik', acc: 'konjanika',       icon: '🐎', cost: 20,  atk: 2,  def: 1,  moves: 2, tech: 'horseback', mounted: true, obs: 'knight', goods: { horses: 2 } },
  swordsman: { name: 'Mačevalac', acc: 'mačevaoca',      icon: '⚔️', cost: 30,  atk: 4,  def: 2,  moves: 1, tech: 'ironworking', obs: 'musketman', goods: { iron: 4 } },
  catapult:  { name: 'Katapult', acc: 'katapult',        icon: '☄️', cost: 40,  atk: 6,  def: 1,  moves: 1, tech: 'mathematics', siege: true, obs: 'cannon', goods: { wood: 8 } },
  pikeman:   { name: 'Helebardnik', acc: 'helebardnika', icon: '🛡️', cost: 30,  atk: 1,  def: 4,  moves: 1, tech: 'feudalism', antiMounted: true, obs: 'musketman', goods: { iron: 2 } },
  knight:    { name: 'Vitez', acc: 'viteza',             icon: '🏇', cost: 45,  atk: 5,  def: 3,  moves: 2, tech: 'chivalry', mounted: true, obs: 'cavalry', goods: { horses: 2, iron: 3 } },
  musketman: { name: 'Mušketir', acc: 'mušketira',       icon: '💂', cost: 45,  atk: 3,  def: 6,  moves: 1, tech: 'gunpowder', obs: 'rifleman', goods: { iron: 4 } },
  cannon:    { name: 'Top', acc: 'top',                  icon: '💣', cost: 55,  atk: 8,  def: 1,  moves: 1, tech: 'metallurgy', siege: true, obs: 'artillery', goods: { iron: 8 } },
  cavalry:   { name: 'Husar', acc: 'husara',             icon: '🐴', cost: 60,  atk: 8,  def: 3,  moves: 2, tech: 'militarytradition', mounted: true, obs: 'tank', goods: { horses: 3 } },
  rifleman:  { name: 'Puškar', acc: 'puškara',           icon: '🎖️', cost: 60,  atk: 5,  def: 9,  moves: 1, tech: 'conscription', goods: { iron: 4 } },
  artillery: { name: 'Teški top', acc: 'teški top',      icon: '🎯', cost: 80,  atk: 12, def: 2,  moves: 1, tech: 'machinetools', siege: true, goods: { iron: 10 } },
  tank:      { name: 'Tenk', acc: 'tenk',                icon: '🚙', cost: 120, atk: 16, def: 8,  moves: 3, tech: 'automobile', goods: { iron: 15 } },
};

// fx keys: foodPct, prodPct, goldPct, sciPct, happy, housing, walls, granary, veteran, waterFood, waterGold, wood
var BUILDINGS = {
  palace:      { name: 'Općina',       cost: 0,   upkeep: 0, fx: { happy: 1 }, noBuild: true, desc: 'Glavno mjesto. +1 sreće, +3 trgovine.' },
  granary:     { name: 'Žitnica',      cost: 40,  upkeep: 1, tech: 'pottery',     goods: { wood: 6 },  fx: { granary: true }, desc: 'Čuva pola hrane kad mjesto naraste.' },
  barracks:    { name: 'Vojarna',      cost: 30,  upkeep: 1, tech: null,          goods: { wood: 5 },  fx: { veteran: true }, desc: 'Nove vojne jedinice su prekaljene (+50%).' },
  sawmill:     { name: 'Pilana',       cost: 35,  upkeep: 1, tech: 'bronze',      goods: { stone: 4 }, fx: { wood: 2, prodPct: 10 }, desc: '+2 drva po potezu, +10% proizvodnje.' },
  walls:       { name: 'Zidine',       cost: 50,  upkeep: 1, tech: 'masonry',     goods: { stone: 15 }, fx: { walls: true }, desc: '+100% obrane jedinicama u mjestu.' },
  temple:      { name: 'Kapelica',     cost: 35,  upkeep: 1, tech: 'ceremonial',  goods: { stone: 6 }, fx: { happy: 2 }, desc: '+2 sreće.' },
  library:     { name: 'Knjižnica',    cost: 60,  upkeep: 1, tech: 'writing',     goods: { wood: 10 }, fx: { sciPct: 50 }, desc: '+50% znanosti.' },
  marketplace: { name: 'Tržnica',      cost: 60,  upkeep: 1, tech: 'currency',    goods: { wood: 10 }, fx: { goldPct: 50, happy: 1 }, desc: '+50% zlata, +1 sreće.' },
  harbor:      { name: 'Pristanište',  cost: 50,  upkeep: 1, tech: 'pottery',     goods: { wood: 12 }, fx: { waterFood: 1 }, coastal: true, desc: '+1 hrane na vodenim poljima.' },
  colosseum:   { name: 'Sajmište',     cost: 70,  upkeep: 2, tech: 'construction', goods: { stone: 20 }, fx: { happy: 3 }, desc: '+3 sreće.' },
  aqueduct:    { name: 'Vodovod',      cost: 70,  upkeep: 1, tech: 'engineering', goods: { stone: 20 }, fx: { housing: 8 }, desc: 'Kuće za još 8 ljudi (8 → 16).' },
  forge:       { name: 'Kovačnica',    cost: 80,  upkeep: 1, tech: 'ironworking', goods: { stone: 10, wood: 10 }, fx: { prodPct: 25, iron: 1 }, desc: '+25% proizvodnje, +1 željeza po potezu.' },
  cathedral:   { name: 'Župna crkva',  cost: 100, upkeep: 2, tech: 'monotheism',  goods: { stone: 25 }, fx: { happy: 3 }, desc: '+3 sreće.' },
  university:  { name: 'Sveučilište',  cost: 120, upkeep: 2, tech: 'university',  goods: { wood: 15, stone: 10 }, fx: { sciPct: 50 }, req: 'library', desc: '+50% znanosti (treba Knjižnica).' },
  bank:        { name: 'Banka',        cost: 100, upkeep: 2, tech: 'banking',     goods: { stone: 10 }, fx: { goldPct: 30 }, req: 'marketplace', desc: '+30% zlata (treba Tržnica).' },
  sewer:       { name: 'Kanalizacija', cost: 120, upkeep: 2, tech: 'sanitation',  goods: { stone: 20, iron: 5 }, fx: { housing: 10 }, req: 'aqueduct', desc: 'Kuće za još 10 ljudi (treba Vodovod).' },
  factory:     { name: 'Tvornica',     cost: 180, upkeep: 3, tech: 'industrialization', goods: { iron: 20 }, fx: { prodPct: 50, iron: 2 }, desc: '+50% proizvodnje, +2 željeza po potezu.' },
  stockexchange: { name: 'Burza',        cost: 150, upkeep: 3, tech: 'economics', goods: { stone: 15 }, fx: { goldPct: 40 }, req: 'bank', desc: '+40% zlata (treba Banka).' },
  powerplant:  { name: 'Elektrana',    cost: 160, upkeep: 3, tech: 'electricity', goods: { iron: 15 }, fx: { prodPct: 30 }, req: 'factory', desc: '+30% proizvodnje (treba Tvornica).' },
  researchlab: { name: 'Laboratorij',  cost: 180, upkeep: 3, tech: 'computers',   goods: { iron: 10 }, fx: { sciPct: 75 }, req: 'university', desc: '+75% znanosti (treba Sveučilište).' },
};

// World wonders: one per world. gfx = empire-wide effects.
var WONDERS = {
  pyramids:    { name: 'Stari grad Đurđevac',     cost: 160, tech: 'masonry',    goods: { stone: 40 }, fx: { prodPct: 25 }, desc: '+25% proizvodnje u ovom mjestu.' },
  colossus:    { name: 'Velika dravska vodenica', cost: 140, tech: 'bronze',     goods: { iron: 15 }, fx: { waterGold: 1 }, coastal: true, desc: '+1 zlata na vodenim poljima ovog mjesta.' },
  gardens:     { name: 'Viseće pelargonije',      cost: 180, tech: 'pottery',    goods: { stone: 30 }, gfx: { happy: 1 }, desc: '+1 sreće u svim tvojim mjestima.' },
  greatlibrary:{ name: 'Velika čitaonica',        cost: 220, tech: 'philosophy', goods: { wood: 30 }, fx: { sciPct: 100 }, desc: '+100% znanosti u ovom mjestu.' },
  greatwall:   { name: 'Koprivnički bedemi',      cost: 200, tech: 'construction', goods: { stone: 50 }, gfx: { walls: true }, desc: 'Vrijede kao Zidine u svim tvojim mjestima.' },
  chapel:      { name: 'Hlebinska galerija',      cost: 300, tech: 'monotheism', goods: { stone: 40 }, gfx: { happy: 2 }, desc: '+2 sreće u svim tvojim mjestima.' },
  copernicus:  { name: 'Kalnička zvjezdarnica',   cost: 300, tech: 'university', goods: { wood: 30, stone: 20 }, gfx: { sciPct: 15 }, desc: '+15% znanosti u svim tvojim mjestima.' },
  smith:       { name: 'Veliki podravski sajam',  cost: 400, tech: 'economics', goods: { stone: 30 }, gfx: { goldPct: 20 }, desc: '+20% zlata u svim tvojim mjestima.' },
  liberty:     { name: 'Kip pijetla',             cost: 450, tech: 'democracy',  goods: { iron: 30 }, gfx: { approval: 10 }, desc: '+10 zadovoljstva svih staleža (suparnicima +1 sreće).' },
  hoover:      { name: 'Dravska hidroelektrana',  cost: 600, tech: 'electricity', goods: { iron: 50, stone: 50 }, gfx: { prodPct: 25 }, desc: '+25% proizvodnje u svim tvojim mjestima.' },
};

var PROJECTS = {
  colony: { name: 'Svemirski brod', cost: 1200, tech: 'spaceflight', goods: { iron: 80 }, desc: 'Povedi naseljenike na Alfu Centauri. Tko ga dovrši, pobjeđuje.' },
};

var TECHS = {
  bronze:      { name: 'Obrada bronce',      req: [] },
  pottery:     { name: 'Lončarstvo',         req: [] },
  alphabet:    { name: 'Abeceda',            req: [] },
  archery:     { name: 'Streličarstvo',      req: [] },
  masonry:     { name: 'Zidarstvo',          req: [] },
  horseback:   { name: 'Jahanje',            req: [] },
  ceremonial:  { name: 'Obredi',             req: [] },
  writing:     { name: 'Pismo',              req: ['alphabet'] },
  ironworking: { name: 'Obrada željeza',     req: ['bronze'] },
  currency:    { name: 'Novac',              req: ['bronze'] },
  mathematics: { name: 'Matematika',         req: ['alphabet', 'masonry'] },
  monarchy:    { name: 'Monarhija',          req: ['ceremonial', 'alphabet'] },
  construction:{ name: 'Graditeljstvo',      req: ['masonry', 'currency'] },
  philosophy:  { name: 'Filozofija',         req: ['writing', 'monarchy'] },
  feudalism:   { name: 'Feudalizam',         req: ['monarchy', 'ironworking'] },
  engineering: { name: 'Inženjerstvo',       req: ['construction', 'mathematics'] },
  monotheism:  { name: 'Monoteizam',         req: ['philosophy'] },
  chivalry:    { name: 'Viteštvo',           req: ['feudalism', 'horseback'] },
  banking:     { name: 'Bankarstvo',         req: ['currency', 'philosophy'] },
  university:  { name: 'Visoke škole',       req: ['philosophy', 'mathematics'] },
  invention:   { name: 'Izumi',              req: ['engineering', 'university'] },
  gunpowder:   { name: 'Barut',              req: ['invention', 'ironworking'] },
  democracy:   { name: 'Demokracija',        req: ['banking', 'invention'] },
  economics:   { name: 'Ekonomija',          req: ['banking', 'university'] },
  metallurgy:  { name: 'Metalurgija',        req: ['gunpowder', 'university'] },
  militarytradition: { name: 'Vojna tradicija',    req: ['chivalry', 'gunpowder'] },
  steam:       { name: 'Parni stroj',        req: ['invention'] },
  conscription:{ name: 'Novačenje',          req: ['democracy', 'metallurgy'] },
  industrialization: { name: 'Industrijalizacija', req: ['steam', 'economics'] },
  sanitation:  { name: 'Higijena',           req: ['engineering', 'industrialization'] },
  electricity: { name: 'Struja',             req: ['metallurgy', 'industrialization'] },
  machinetools:{ name: 'Alatni strojevi',    req: ['industrialization', 'conscription'] },
  combustion:  { name: 'Motor',              req: ['electricity', 'steam'] },
  automobile:  { name: 'Automobil',          req: ['combustion', 'machinetools'] },
  computers:   { name: 'Računala',           req: ['electricity', 'sanitation'] },
  rocketry:    { name: 'Raketna tehnika',    req: ['automobile', 'computers'] },
  spaceflight: { name: 'Let u svemir',       req: ['rocketry'] },
};

// Tropico-style factions and edicts. fx = approval change while the edict is active.
var FACTIONS = {
  military:  { name: 'Vojska',     icon: '⚔️' },
  clergy:    { name: 'Svećenstvo', icon: '⛪' },
  merchants: { name: 'Trgovci',    icon: '💰' },
  peasants:  { name: 'Seljaci',    icon: '🌾' },
};

var TAX_RATES = {
  low:    { name: 'Niski',    gold: 0.3, fx: { merchants: 6, peasants: 10 } },
  normal: { name: 'Umjereni', gold: 0.5, fx: {} },
  high:   { name: 'Visoki',   gold: 0.7, fx: { merchants: -8, peasants: -15 } },
};

var EDICTS = {
  martial:       { name: 'Izvanredno stanje', tech: null,         cost: 0, fx: { military: 12, peasants: -10 }, desc: '+1 sreće za svaku jedinicu u mjestu (najviše 3).' },
  festivals:     { name: 'Proštenja',         tech: null,         costPerCity: 1, fx: { peasants: 12, clergy: -6 }, desc: '+1 sreće u svakom mjestu. Stoji 1 zlata po mjestu.' },
  workethic:     { name: 'Radna subota',      tech: null,         cost: 0, fx: { merchants: 8, peasants: -12 }, desc: '+15% proizvodnje, -1 sreće u svakom mjestu.' },
  agrarian:      { name: 'Agrarna reforma',   tech: 'pottery',    cost: 2, fx: { peasants: 12, merchants: -8 }, desc: '+1 hrane u svakom mjestu. Stoji 2 zlata.' },
  statereligion: { name: 'Državna vjera',     tech: 'ceremonial', cost: 0, fx: { clergy: 15, merchants: -6 }, desc: '+1 sreće u mjestima s Kapelicom.' },
  conscription:  { name: 'Vojna obveza',      tech: 'bronze',     cost: 0, fx: { military: 10, peasants: -12 }, desc: 'Vojne jedinice traže 25% manje proizvodnje.' },
  freemarket:    { name: 'Slobodno tržište',  tech: 'currency',   cost: 0, fx: { merchants: 15, peasants: -6, clergy: -4 }, desc: '+20% zlata.' },
  literacy:      { name: 'Opismenjavanje',    tech: 'writing',    cost: 3, fx: { clergy: -8, peasants: 5 }, desc: '+20% znanosti. Stoji 3 zlata.' },
  propaganda:    { name: 'Promidžba',         tech: 'monarchy',   cost: 4, fx: { military: 5, clergy: 5, merchants: 5, peasants: 5 }, desc: 'Svi staleži +5. Stoji 4 zlata.' },
};

// The peoples: ten villages of Podravina, each with the cast of its own game elsewhere on the site.
// gen and acc are the genitive and the accusative (the dative is the name with -ma), for use in sentences.
// A save keeps only the number of its people, so new ones go at the end.
var CIVS = [
  { name: 'Gruntovčani', gen: 'Gruntovčana', acc: 'Gruntovčane', leader: 'Dudek', color: 0xd83a34, cities: ['Gruntovec', 'Novigrad Podravski', 'Javorovac', 'Delovi', 'Vlaislav', 'Srdinac', 'Plavšinac', 'Borovljani', 'Glogovac', 'Komarnica', 'Bakovčica', 'Jagnjedovec', 'Herešin', 'Štaglinec', 'Reka', 'Starigrad'] },
  { name: 'Hlebinci', gen: 'Hlebinaca', acc: 'Hlebince', leader: 'Jožek Kistić', color: 0x3a74e0, cities: ['Hlebine', 'Gabajeva Greda', 'Sigetec', 'Peteranec', 'Đelekovec', 'Imbriovec', 'Torčec', 'Selnica Podravska', 'Cenkovec', 'Antolovec', 'Kuzminec', 'Rasinja', 'Subotica Podravska', 'Koledinec', 'Lukovec', 'Komatnica'] },
  { name: 'Legrađani', gen: 'Legrađana', acc: 'Legrađane', leader: 'Bači Ferenc', color: 0xf0c828, cities: ['Legrad', 'Veliki Otok', 'Mali Otok', 'Zablatje', 'Kutnjak', 'Donja Dubrava', 'Kotoriba', 'Donji Vidovec', 'Sveta Marija', 'Goričan', 'Prelog', 'Cirkovljan', 'Draškovec', 'Hemuševec', 'Oporovec', 'Otok Virje'] },
  { name: 'Đurđevčani', gen: 'Đurđevčana', acc: 'Đurđevčane', leader: 'Štef Picokar', color: 0xf07a20, cities: ['Đurđevac', 'Kalinovac', 'Čepelovac', 'Mičetinac', 'Budrovac', 'Sirova Katalena', 'Suha Katalena', 'Grkine', 'Batinske', 'Severovci', 'Podravske Sesvete', 'Kloštar Podravski', 'Pitomača', 'Otrovanec', 'Kladare', 'Turnašica'] },
  { name: 'Molvarci', gen: 'Molvaraca', acc: 'Molvarce', leader: 'Đuka Plinar', color: 0x2cc0c0, cities: ['Molve', 'Molve Ledine', 'Molve Grede', 'Čingi-Lingi', 'Novo Virje', 'Medvedička', 'Crnec', 'Drenovica', 'Kingovo', 'Plinarevo', 'Baklja', 'Cjevovac', 'Bušotinci', 'Zlatna Greda', 'Lepi Brod', 'Stara Drava'] },
  { name: 'Koprivničanci', gen: 'Koprivničanaca', acc: 'Koprivničance', leader: 'Lojz Vegeta', color: 0xd040c0, cities: ['Koprivnica', 'Koprivnički Bregi', 'Koprivnički Ivanec', 'Kunovec', 'Goričko', 'Botinovec', 'Pustakovec', 'Močile', 'Draganovec', 'Glogovec', 'Sokolovac', 'Veliki Poganac', 'Mali Poganac', 'Lepavina', 'Kamenica', 'Rijeka Koprivnička'] },
  { name: 'Repašani', gen: 'Repašana', acc: 'Repašane', leader: 'Crni Dudek', color: 0x8a5ae8, cities: ['Repaš', 'Crni Jarek', 'Vučja Jama', 'Gavranovo', 'Tamni Lug', 'Mrtva Drava', 'Hrastov Gaj', 'Močvarec', 'Divlji Kraj', 'Vranje Selo', 'Mračna Draga', 'Trnovec', 'Jazbina', 'Sovin Dol', 'Repaški Most', 'Ledine Repaške'] },
  { name: 'Virovci', gen: 'Virovaca', acc: 'Virovce', leader: 'Mara Guščarica', color: 0x9a5a2a, cities: ['Virje', 'Šemovci', 'Hampovica', 'Miholjanec', 'Donje Zdjelice', 'Rakitnica', 'Stari Gradac', 'Ferdinandovac', 'Brodić', 'Lepa Greda', 'Trepče', 'Kozarevac', 'Prugovac', 'Guščarovo', 'Perjanec', 'Topolovec'] },
  { name: 'Drnjanci', gen: 'Drnjanaca', acc: 'Drnjance', leader: 'Kata Licitarka', color: 0xff7aa8, cities: ['Drnje', 'Botovo', 'Drnjanski Berek', 'Veliki Grabičani', 'Mali Grabičani', 'Cvetkovec', 'Medenjak', 'Srcovec', 'Ogledalci', 'Licitarsko', 'Vrbik', 'Kolarovec', 'Svilno', 'Mostec', 'Pčelarevo', 'Lipovec'] },
  { name: 'Goljani', gen: 'Goljana', acc: 'Goljane', leader: 'Dida Skelar', color: 0xf4f4f4, cities: ['Gola', 'Ždala', 'Gotalovo', 'Novačka', 'Otočka', 'Skelarnica', 'Vrbova Ada', 'Pesek', 'Čikovica', 'Rogozec', 'Ribnjak', 'Širine', 'Zakantar', 'Veslovec', 'Kormanovo', 'Prekodravlje'] },
];

var BARBARIAN_COLOR = 0x2a2a2a;
var BANDITS = { name: 'Razbojnici', gen: 'Razbojnika', acc: 'Razbojnike', leader: 'razbojnički harambaša', color: BARBARIAN_COLOR, cities: [] };

var MAP_SIZES = {
  small:  { name: 'Mala',    w: 44,  h: 32, ai: 3 },
  medium: { name: 'Srednja', w: 64,  h: 44, ai: 4 },
  large:  { name: 'Velika',  w: 84,  h: 56, ai: 6 },
  huge:   { name: 'Golema',  w: 104, h: 68, ai: 8 },
};

// AI bonuses by difficulty (multipliers on AI yields) and the human's base content citizens.
var DIFFICULTIES = {
  easy:     { name: 'Nadničar',   ai: 0.75, content: 5, aggression: 0.7 },
  normal:   { name: 'Seljak',     ai: 1.0,  content: 4, aggression: 1.0 },
  hard:     { name: 'Starješina', ai: 1.25, content: 4, aggression: 1.2 },
  deity:    { name: 'Grof',       ai: 1.5,  content: 3, aggression: 1.4 },
};

// Precompute tech tiers (1 + deepest prerequisite) and research cost.
(function () {
  function tier(k) {
    var t = TECHS[k];
    if (t.tier) return t.tier;
    var m = 0;
    t.req.forEach(function (r) { m = Math.max(m, tier(r)); });
    t.tier = m + 1;
    return t.tier;
  }
  Object.keys(TECHS).forEach(function (k) {
    tier(k);
    TECHS[k].cost = Math.round(26 * Math.pow(TECHS[k].tier, 1.75) + 10);
  });
})();

function techUnlocks(techKey) {
  var out = [];
  Object.keys(UNITS).forEach(function (k) { if (UNITS[k].tech === techKey) out.push(UNITS[k].name); });
  Object.keys(BUILDINGS).forEach(function (k) { if (BUILDINGS[k].tech === techKey) out.push(BUILDINGS[k].name); });
  Object.keys(WONDERS).forEach(function (k) { if (WONDERS[k].tech === techKey) out.push(WONDERS[k].name + ' (čudo)'); });
  Object.keys(PROJECTS).forEach(function (k) { if (PROJECTS[k].tech === techKey) out.push(PROJECTS[k].name); });
  Object.keys(IMPROVEMENTS).forEach(function (k) { if (IMPROVEMENTS[k].tech === techKey) out.push(IMPROVEMENTS[k].name + ' (uređenje zemlje)'); });
  Object.keys(EDICTS).forEach(function (k) { if (EDICTS[k].tech === techKey) out.push(EDICTS[k].name + ' (ukaz)'); });
  return out;
}
