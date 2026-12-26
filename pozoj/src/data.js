// Items, spells, tolls, creatures, quests and every conversation in the game.
const ITEMS = {
    batina: { name: 'Drenova batina', kind: 'weapon', dmg: 8, price: 30, look: 'mace' },
    sjekira: { name: 'Drvarska sjekira', kind: 'weapon', dmg: 13, price: 110, look: 'axe' },
    kosa: { name: 'Žetvena kosa', kind: 'weapon', dmg: 19, price: 280, look: 'scythe' },
    vile: { name: 'Okovane vile', kind: 'weapon', dmg: 28, price: 750, look: 'fork' },
    zubaca: { name: 'Kosa od pozojeva zuba', kind: 'weapon', dmg: 40, price: 1200, look: 'tooth' },
    luk: { name: 'Vrbov luk', kind: 'bow', dmg: 12, price: 70 },
    tisov_luk: { name: 'Tisov luk', kind: 'bow', dmg: 22, price: 380 },
    prsluk: { name: 'Vezeni prsluk', kind: 'armor', armor: 10, price: 20 },
    kozuh: { name: 'Ovčji kožuh', kind: 'armor', armor: 25, price: 140 },
    lonci: { name: 'Oklop od lonaca', kind: 'armor', armor: 42, price: 400 },
    ljuske: { name: 'Kožuh od pozojevih ljusaka', kind: 'armor', armor: 75, price: 1100 },
    caj: { name: 'Čaj od stolisnika', kind: 'potion', stat: 'hp', amt: 60, price: 25 },
    medica: { name: 'Medica', kind: 'potion', stat: 'mp', amt: 60, price: 25 },
    gemist: { name: 'Gemišt', kind: 'potion', stat: 'sp', amt: 70, price: 20 },
    gibanica: { name: 'Komad gibanice', kind: 'potion', stat: 'hp', amt: 15, price: 3 },
    jabuka: { name: 'Jabuka', kind: 'potion', stat: 'sp', amt: 35, price: 8 },
    strijele: { name: 'Strijele (15)', kind: 'arrows', qty: 15, price: 12 },
    knjiga_kugla: { name: 'Bilježnica: Ognjena kugla', kind: 'tome', spell: 'kugla', price: 160 },
    knjiga_slana: { name: 'Bilježnica: Slana', kind: 'tome', spell: 'slana', price: 320 },
    pevec: { name: 'Pevec Vikač', kind: 'quest' },
    jana: { name: 'Zvono Jana', kind: 'quest' },
    bara: { name: 'Zvono Bara', kind: 'quest' },
    mara: { name: 'Zvono Mara', kind: 'quest' },
    zub: { name: 'Pozojev zub', kind: 'quest' },
};
const SPELLS = {
    zerava: { name: 'Žerava', cost: 16, kind: 'stream', dmg: 28 },
    kamilica: { name: 'Kamilica', cost: 15, kind: 'heal', amt: 24 },
    kugla: { name: 'Ognjena kugla', cost: 24, kind: 'bolt', dmg: 36, speed: 520, tex: 'ember' },
    slana: { name: 'Slana', cost: 30, kind: 'bolt', dmg: 44, speed: 620, tex: 'icicle', slow: true },
};
// what Dudek can do with the hand bell Lojz casts for him
const TOLLS = {
    grom: { name: 'Grmljavina', what: 'odbacuje sve pred tobom', key: 'Z', cries: ['', 'BIM!', 'BIM-BAM!', 'BIM-BAM-BUM!'], cd: [0, 6000, 8000, 10000] },
    vihor: { name: 'Vihor', what: 'nosi te kao vjetar', key: 'X', cries: ['', 'CIN-CIN!'], cd: [0, 4000] },
    olovo: { name: 'Olovno zvono', what: 'obara pozoja na zemlju', key: 'C', cries: ['', 'BOOONG!'], cd: [0, 11000] },
};
const BELLS = {
    jana: { toll: 'grom', name: 'Jana', say: 'Jana! Najmlađa, a najglasnija. Od njezine bronce izlit ću ti ručno zvonce. Kad njime mahneš, grmi kao u srpnju.' },
    bara: { toll: 'vihor', name: 'Bara', say: 'Bara, srednja sestra. Njom su zvonili kad vjetar treba potjerati. Evo, primi: s njezinim ćeš glasom i ti biti vjetar.' },
    mara: { toll: 'olovo', name: 'Mara', say: 'Mara... osam metri bronce i jedan glas. Od njega oblaci padaju na zemlju. A i ono kaj leti među njima.' },
};

// rad = hit radius; aggro = how far it notices; size = how big
const FOES = {
    voluharica: { name: 'Voluharica', hp: 16, dmg: 4, speed: 115, range: 24, cd: 800, xp: 5, gold: [0, 3], aggro: 200, rad: 13, beast: true, size: 0.8 },
    lisica: { name: 'Lisica', hp: 26, dmg: 6, speed: 145, range: 32, cd: 900, xp: 9, gold: [0, 0], aggro: 190, rad: 17, beast: true, size: 0.85 },
    vuk: { name: 'Vuk', hp: 34, dmg: 7, speed: 140, range: 34, cd: 900, xp: 12, gold: [0, 0], aggro: 250, rad: 18, beast: true },
    krtica: { name: 'Pješčana krtica', hp: 60, dmg: 11, speed: 88, range: 34, cd: 1000, xp: 24, gold: [2, 14], aggro: 240, rad: 17, beast: true },
    thief: { name: 'Švercer', hp: 55, dmg: 10, speed: 92, range: 34, cd: 1000, xp: 22, gold: [5, 30], aggro: 260, rad: 15, loot: 0.3 },
    bowman: { name: 'Švercer s lukom', hp: 40, dmg: 9, speed: 88, range: 240, cd: 1700, xp: 22, gold: [5, 25], aggro: 320, rad: 15, ranged: true, loot: 0.25 },
    martin: { name: 'Crni Martin', hp: 210, dmg: 18, speed: 95, range: 40, cd: 1100, xp: 100, gold: [80, 140], aggro: 280, rad: 19, boss: true, loot: 1, size: 1.25 },
    strasilo: { name: 'Strašilo', hp: 65, dmg: 12, speed: 78, range: 34, cd: 1100, xp: 28, gold: [3, 20], aggro: 230, rad: 15, loot: 0.2 },
    gubavica: { name: 'Gubavica', hp: 120, dmg: 12, speed: 92, range: 44, cd: 1100, xp: 45, gold: [0, 0], aggro: 260, rad: 26, spit: true, beast: true, size: 1.4 },
    krtolin: { name: 'Krtolin, kralj krtica', hp: 340, dmg: 22, speed: 88, range: 52, cd: 1200, xp: 220, gold: [100, 150], aggro: 500, rad: 30, boss: true, clang: true, beast: true, size: 1.75, cry: 'Tko mi to hoda po stropu?!' },
    mahovnjak: { name: 'Mahovnjak', hp: 170, dmg: 20, speed: 100, range: 40, cd: 1200, xp: 75, gold: [0, 30], aggro: 250, rad: 20, regen: 4, size: 1.2 },
    vepar: { name: 'Bilogorski vepar', hp: 400, dmg: 38, speed: 120, range: 52, cd: 1800, xp: 170, gold: [0, 0], aggro: 300, rad: 32, neutral: true, heavy: true, beast: true, size: 1.8 },
    young: { name: 'Tučonosac, mladi pozoj', hp: 620, dmg: 24, xp: 400, boss: true, size: 0.8, cry: 'Donosi tuču!', shot: 'hail' },
    old: { name: 'Stari Pozoj', hp: 1600, dmg: 36, xp: 1000, boss: true, skyborn: true, size: 1.1, cry: 'Tko je to zvonil?!', shot: 'fireball' },
};

// Quest stages. A marker is [mapId, npcId | {x, y} in tiles]; mb is the one inside the tunnels.
const HOLE = ['world', { x: 110, y: 34 }];
const bellQuest = (id, name, where, m, mb) => ({
    name, get: () => S.f[id], stages: {
        1: { d: where, m, mb },
        2: { d: 'Imaš zvono ' + BELLS[id].name + '. Odnesi ga zvonoljevaru Lojzu u Koprivnicu.', m: ['world', 'lojz'] },
        3: { d: BELLS[id].name + ' je na sigurnom kod Lojza, a njezin glas u tvom zvoncu.', done: true },
    },
});
const QUESTS = {
    main: {
        name: 'Tri sestre', get: () => S.q, stages: {
            0: { d: 'Jutros u Gruntovcu nije zazvonilo. Pitaj zvonara Imbru kraj crkve.', m: ['world', 'imbro'] },
            1: { d: 'Ukradena su tri zvona koja drže pozoja u snu: Jana, Bara i Mara. Nađi ih kojim god redom želiš i odnesi Lojzu.' },
            2: { d: 'Tvoje zvonce ima tri glasa, ali nije ugođeno. Potraži vilu na adi nasred Drave.', m: ['world', 'vila'] },
            3: { d: 'Stari Pozoj se budi pod Kalnikom. Obori ga Olovnim zvonom (C) i pobijedi.', m: ['world', { x: 17, y: 79 }] },
            4: { d: 'Pozoj je pao. Vrati se Imbri u Gruntovec.', m: ['world', 'imbro'] },
            5: { d: 'Tri sestre opet zvone nad Podravinom.', done: true },
        },
    },
    jana: bellQuest('jana', 'Zvono Jana', 'Kolotrag vodi u Đurđevačke pijeske i nestaje u rupi. Nešto je Janu odvuklo pod zemlju.', HOLE, ['krtine', { x: 10, y: 47 }]),
    bara: bellQuest('bara', 'Zvono Bara', 'Baru je kupio Crni Martin, vođa švercera. Logor mu je u Repaškoj šumi, preko Drave.', ['world', { x: 92, y: 6 }]),
    mara: bellQuest('mara', 'Zvono Mara', 'Maru je iz tornja odnijelo nešto s krilima. Kruži nad Bilogorskim vinogradima.', ['world', { x: 105, y: 78 }]),
    pevec: {
        name: 'Regičin pevec', side: true, get: () => S.f.pevec, stages: {
            1: { d: 'Regici je nestao pevec Vikač. Zadnji put čuli su ga ispod Đurđevačkih pijesaka.', m: HOLE, mb: ['krtine', { x: 66, y: 9 }] },
            2: { d: 'Vikač je s tobom. Kad obaviš u krtinama, vrati ga Regici.', m: ['world', 'regica'] },
            3: { d: 'Vikač opet budi cijeli Gruntovec.', done: true },
        },
    },
    vepar: {
        name: 'Vepar u kukuruzu', side: true, get: () => S.f.vepar, stages: {
            1: { d: 'Divovski vepar iz Starog hrastika gazi polja. Kapetanica Jelka plaća tko ga smiri.', m: ['world', { x: 47, y: 79 }] },
            2: { d: 'Vepar je gotov. Javi se kapetanici Jelki po nagradu.', m: ['world', 'jelka'] },
            3: { d: 'Polja su mirna, a u Koprivnici se pekla veprovina.', done: true },
        },
    },
};

// A conversation: { t: text, c: [{ l: label, go() -> the next one | undefined }] }. No go = goodbye.
const bye = { l: 'Zbogom.' };
const shop = (title, list) => ({ l: 'Pokaži kaj prodaješ.', go() { UI.openShop(title, list); } });
const say = (t, ...c) => ({ t, c: [...c, bye] });
const chat = (name, lines) => ({ name, talk: () => say(pick(lines)) });

const NPCS = {
    imbro: {
        name: 'Zvonar Imbro', talk() {
            if (S.q === 0) return say('Četrdeset godina zvonim, Dudek, i jutros — ništa. Uže visi, a zvona nema! Ni našeg, ni u Koprivnici, ni gore na Bilogori. Tri sestre: Jana, Bara i Mara. Sve tri u jednoj noći.', {
                l: 'Komu trebaju zvona?', go: () => say('Nije pitanje komu trebaju, nego komu smetaju. Pod Kalnikom spava Stari Pozoj, zmaj iz jajca crnog pevca. Dok zvona zvone, on hrče. A sinoć se prevrnul na drugi bok. I ti si čul, kaj ne?', {
                    l: 'Nađem ja njih, Imbro.', go() {
                        for (const b in BELLS) S.f[b] = Math.max(1, S.f[b]);
                        G.setQ(1); G.give('caj', 2);
                        return say('Znal sam! Jana je odvučena na pijeske, Baru je kupil Martin u Repašu, a po Maru je došlo nešto s krilima. Kaj nađeš, nosi Lojzu u Koprivnicu, on je zvonoljevar. I popij čaj, hladno je.');
                    },
                }),
            });
            if (S.q < 4) return say(pick(['Tiho je, Dudek. Pretiho. Čuješ kak zemlja diše?', 'Navečer i dalje primim uže. Iz navike.', 'Zvono ti je kao čovjek: dok ga ne udariš, ne znaš kakvo je.']));
            if (S.q === 4) return {
                t: 'Čul sam, Dudek! Prvo grmljavina, onda jedan jedini udarac... i tišina, ali dobra. Lojz je jutros dopeljal sve tri. Hoćeš ti prvi potegnuti?', c: [{ l: '(Potegni uže.)', go() { G.setQ(5); UI.victory(); } }],
            };
            return say('Čuješ ih? Jana, Bara, Mara. Tak zvuči dom.');
        },
    },
    regica: {
        name: 'Regica', talk() {
            const s = shop('Regičin dućan', ['caj', 'medica', 'gemist', 'gibanica', 'jabuka', 'strijele']);
            if (S.f.pevec === 0) return say('Dudek, Vikača nema! Tri dana kokoši hodaju kao udovice. Joža veli da je čul kukurikanje iz zemlje, tam na pijescima. Dijete izmišlja... ali ja ipak ne spim.', {
                l: 'Donesem ti pevca.', go() { S.f.pevec = 1; G.questUpdate('pevec', 'Novi zadatak'); return say('Budeš? Onda čuvaj i sebe i njega. A njega malo više.', s); },
            }, s);
            if (S.f.pevec === 2 && !S.flags.darkOpen) return say('Vikač! Živ! Znaš kaj, nek ide još malo s tobom. Mrak ne podnosi, a mrak ne podnosi njega. Dolje bude ti trebal.', s);
            if (S.f.pevec === 2) return { t: 'Vikač moj! Pa ti si se udebljal! Dudek, dođi sim da te poljubim. I evo, štedjela sam za novi šporet, ali ti si zaslužil.', c: [{ l: 'Izvoli pevca.', go() { G.take('pevec'); G.addGold(300); S.f.pevec = 3; G.questUpdate('pevec', 'Zadatak dovršen'); return say('Sutra u četiri ujutro bude ti žao.', s); } }] };
            return say(pick(['Jesi jel? Nisi jel. Vidi se.', 'Gibanica je od jutros, gemišt je od lani.', 'Ako ideš prema Dravi, obuci suhe čarape.']), s);
        },
    },
    miska: { name: 'Kovač Miška', talk: () => say(pick(['Batina je dobra dok ti je protivnik drvo. Za ostalo trebaš željezo.', 'Tko dobro kuje, taj dobro spava. Ja ne spim.', 'Luk nije sramota, Dudek. Sramota je promašiti štagalj.']), shop('Miškina kovačnica', ['batina', 'sjekira', 'luk', 'strijele', 'kozuh'])) },
    jaga: chat('Teta Jaga', ['Pozoj ti je izašel iz jajca kaj ga je snesel crni pevec. Sedam godina na gnoju, i eto ti ga.', 'Kad tuča ide, zvoni. Kad pozoj ide, zvoni jače.', 'Strašila po noći ne stoje tam gdje stoje po danu. Ja sam brojala.']),
    joza: chat('Mali Joža', ['Ja bum isto išel na pozoja! Kad napišem zadaću.', 'Čul sam pevca ispod zemlje. Nitko mi ne veruje.', 'Krtice na pijesku su veće od mog japice!']),
    jelka: {
        name: 'Kapetanica Jelka', talk() {
            const tip = S.q === 1 ? 'Za Baru ti je Martin u Repašu: most je kraj skele, sjeverno. Na pijeske izađi na istočna vrata. ' : '';
            if (S.f.vepar === 0) return say(tip + 'A ako već ideš okolo: u Starom hrastiku je vepar velik kao kola. Pogazil je pola kukuruza. Tko ga smiri, dobiva dvjesto zlatnika.', { l: 'Primam se vepra.', go() { S.f.vepar = 1; G.questUpdate('vepar', 'Novi zadatak'); } });
            if (S.f.vepar === 2) return { t: 'Gotov? Onaj vepar? Moja straža je na njega potrošila dvije godine i jedne hlače. Evo nagrade.', c: [{ l: 'Hvala.', go() { S.f.vepar = 3; G.addGold(200); G.questUpdate('vepar', 'Zadatak dovršen'); } }] };
            return say(tip + pick(['Grad bez zvona je kao straža bez brkova.', 'Vrata se zatvaraju u ponoć. Osim ako netko zaboravi. Uvijek netko zaboravi.']));
        },
    },
    lojz: {
        name: 'Zvonoljevar Lojz', talk() {
            const s = shop('Lojzova ljevaonica', ['kosa', 'vile', 'lonci', 'tisov_luk', 'strijele', ...(G.has('zub') ? ['zubaca', 'ljuske'] : [])]);
            const id = Object.keys(BELLS).find(b => S.f[b] === 2);
            if (id) return {
                t: BELLS[id].say, c: [{
                    l: '(Predaj zvono i primi zvonce.)', go() {
                        G.take(id); S.f[id] = 3; G.learnToll(BELLS[id].toll, 1); G.questUpdate(id, 'Zadatak dovršen');
                        if (S.q === 1 && Object.keys(BELLS).every(b => S.f[b] === 3)) { G.setQ(2); return say('To su sve tri! Ali čuješ? Zvonce malo krivi. Ugoditi ga zna samo vila na adi, nasred Drave. Moj ded joj je nosil med. I ti budi pristojan.', s); }
                        return say('Pazi kud mašeš. I vrati se kad nađeš ostale sestre.', s);
                    },
                }],
            };
            if (G.has('zub')) return say('Je li to pozojev zub? Donesi ga bliže svjetlu... Od toga ti skujem nešto kaj ni moj ded nije skoval.', s);
            return say(S.q < 1 ? 'Kaj god kupiš, ne tresi po podu. Bronca pamti.' : S.q < 2 ? 'Tri zvona, tri sestre, sve iz ove peći. Moj ded ih je lil. Nosi ih k meni, ja ću znati kaj s njima.' : 'Dobro zvoni to tvoje zvonce. Skoro kao moje.', s);
        },
    },
    franca: { name: 'Teta Franca', talk: () => say('Trave, čajevi, med i jabuke! Lijek za sve, osim za lijenost.', shop('Francin štand', ['caj', 'medica', 'gemist', 'jabuka', 'gibanica'])) },
    student: { name: 'Grabancijaš', talk: () => say(pick(['Dvanaest nas je ušlo u crnu školu, jedanaest je izašlo. Ja sam onaj koji još otplaćuje knjige.', 'Pozoja se ne pobjeđuje snagom. Prvo ga spusti na zemlju, onda razgovaraj.', 'Slana usporava sve kaj ima noge. A žerava... no, sam probaj.']), shop('Bilježnice iz crne škole', ['knjiga_kugla', 'knjiga_slana', 'medica'])) },
    gospon: chat('Gospon Franjo', ['Ja sam osobno predlagao da zvona osiguramo. Osobno.', 'Miriše na paprikaš. To je jedino kaj me drži.', 'Iz Gruntovca? A, to je ono selo kaj se ne vidi od guski.']),
    kuma: chat('Kuma Bara', ['Zvono se zove Bara po mojoj prababi. Obje su bile glasne.', 'Na Bilogori je tuklo kao šaka ledeno, a nebo vedro. To nije vrijeme, to je zmaj.', 'Mahovnjak ti sam zaraste ako ga pustiš. Kao korov.']),
    guard: { name: 'Stražar', talk: () => say(S.q >= 2 && S.q < 5 && Math.random() < 0.5 ? 'Ti si onaj sa zvoncem? Moja mama pali svijeću za tebe.' : pick(['Vrata su otvorena, ali mi ih svejedno čuvamo.', 'Sinoć mi je krtica ukrala čizmu. Lijevu.', 'Ako vidiš vuka, bježi. Ako vidiš dva, bježi brže.', 'Pero na kapi je od pevca. Nije od Vikača, kunem se.'])) },
    djura: { name: 'Skelar Đura', talk: () => say(pick(['Prek mosta je Repaš. Tam ti šverceri broje tuđe novce.', 'Drava ti da ribu i uzme čizme. Pošteno.', 'Vila? Je, vidim je kad je magla. Mahnem ja, mahne ona.'])) },
    vila: {
        name: 'Vila Dravica', talk() {
            if (S.q < 2) return say('Tiho, Dudek. Rijeka sluša. Tvoje ruke još nemaju glas, a ja ugađam samo ono što zvoni. Vrati se kad ti u zvoncu budu sve tri sestre.');
            if (S.q === 2) return {
                t: 'Donosiš tri glasa u jednoj ruci. Jana viče, Bara žuri, Mara šuti. Zato krivi. Umoči zvonce u Dravu, a ja ću ih naučiti da pjevaju skupa.', c: [{
                    l: '(Umoči zvonce u rijeku.)', go() {
                        G.learnToll('grom', 3); restore(); G.setQ(3);
                        return say('Čuješ? Sad su jedno. A čuo je i on: pod Kalnikom puca kamen. Stari Pozoj ne silazi sam na zemlju. Kad je visoko, udari Olovno zvono. I ne boj se. Boji se on.');
                    },
                }],
            };
            return say(S.q === 3 ? 'Kalnik, Dudek. Dok ne svane, a on se ne razbudi do kraja.' : 'Voda opet nosi zvuk zvona do mora. Hvala ti.');
        },
    },
};
