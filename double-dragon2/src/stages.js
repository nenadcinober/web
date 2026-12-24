// The road, in world units: how far up and down the screen a fight can move.
const FLOOR_TOP = 156, FLOOR_BOT = 232;

// The missions. place is the scenery, painted in places.js.
//
// Each wave triggers when the camera reaches wave.x; the camera stays locked there until every
// enemy in the wave is down. The last wave sits at width - GAME_W (the end of the stage).
// Enemy entries: [type, side ('r' | 'l'), delay ms, weapon?]
const STAGES = [
    {
        name: 'MISIJA 1', title: 'SELO GRUNTOVEC', music: 'stage1', width: 1280, place: 'village',
        props: [['drum', 420, 172], ['crate', 820, 166]],
        pickups: [['bat', 520, 200]],
        waves: [
            { x: 0, e: [['williams', 'r', 600], ['williams', 'r', 1800]] },
            { x: 320, e: [['williams', 'r', 0], ['roper', 'l', 800], ['williams', 'r', 2500, 'bat']] },
            { x: 640, e: [['linda', 'r', 0], ['roper', 'r', 700, 'knife'], ['williams', 'l', 2400]] },
            { x: 960, boss: true, intro: ['MESAR', 'GAZDA IZ MESNICE'], e: [['abobo', 'r', 300], ['williams', 'l', 4000], ['linda', 'r', 9000]] },
        ],
    },
    {
        name: 'MISIJA 2', title: 'UZ DRAVU', music: 'stage2', width: 1600, place: 'drava',
        props: [['drum', 700, 170], ['drum', 1180, 210]],
        pickups: [['knife', 400, 210], ['jabuka', 900, 212]],
        waves: [
            { x: 0, e: [['linda', 'r', 600], ['williams', 'l', 1500]] },
            { x: 320, e: [['roper', 'r', 0, 'knife'], ['williams', 'r', 900], ['williams', 'l', 2400, 'bat']] },
            { x: 640, e: [['linda', 'r', 0], ['linda', 'l', 600], ['roper', 'r', 2600]] },
            { x: 960, e: [['abobo', 'r', 0], ['williams', 'l', 2000, 'bat']] },
            { x: 1280, boss: true, intro: ['KOVAČ', 'ŠAKE KAO NAKOVANJ'], e: [['bolo', 'r', 300], ['roper', 'l', 3500], ['linda', 'r', 8000]] },
        ],
    },
    {
        name: 'MISIJA 3', title: 'SAJAM U KOPRIVNICI', music: 'stage4', width: 1600, place: 'town', hazard: 'car',
        props: [['crate', 520, 170], ['drum', 1100, 208]],
        pickups: [['jabuka', 280, 214]],
        waves: [
            { x: 0, e: [['rakijas', 'r', 800], ['williams', 'l', 1800]] },
            { x: 320, e: [['roper', 'r', 0], ['rakijas', 'r', 1200], ['linda', 'l', 2600]] },
            { x: 640, e: [['williams', 'r', 0, 'bat'], ['rakijas', 'l', 800], ['roper', 'r', 2200, 'knife'], ['rakijas', 'r', 4200]] },
            { x: 960, e: [['bolo', 'r', 0], ['rakijas', 'l', 2500]] },
            { x: 1280, boss: true, intro: ['BRAĆA MESARI', 'DUPLO MESA, DUPLO BATINA'], e: [['abobo', 'r', 300], ['abobo', 'l', 700], ['rakijas', 'r', 7000]] },
        ],
    },
    {
        name: 'MISIJA 4', title: 'ZIMSKA NOĆ', music: 'stage3', width: 1600, place: 'winter',
        props: [['crate', 360, 174], ['drum', 1000, 206]],
        pickups: [['bat', 300, 210], ['kobasica', 980, 204]],
        waves: [
            { x: 0, e: [['roper', 'r', 600], ['roper', 'l', 1400], ['linda', 'r', 3000]] },
            { x: 320, e: [['abobo', 'r', 0], ['williams', 'l', 1400, 'bat']] },
            { x: 640, e: [['linda', 'r', 0], ['williams', 'l', 300, 'knife'], ['roper', 'r', 2200], ['linda', 'l', 4200]] },
            { x: 960, e: [['burnov', 'r', 200], ['williams', 'l', 5000]] },
            { x: 1280, boss: true, intro: ['CRNI DUDEK', 'VOĐA ŠVERCERSKE BANDE'], e: [['shadow', 'r', 600]] },
        ],
    },
];
