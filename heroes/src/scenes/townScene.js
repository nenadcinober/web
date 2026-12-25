// Town screen: a painted panorama of the town's buildings plus garrison, visiting hero and all town
// services (build, recruit, mage guild, market, tavern, blacksmith).
const TOWN_POS = {
    walls: [512, 262], hall: [512, 326], mage: [938, 330], d7: [106, 330],
    silo: [238, 322], market: [330, 334], tavern: [692, 332], blacksmith: [818, 336],
    d1: [88, 438], d2: [244, 438], d3: [396, 438], d4: [630, 438], d5: [782, 438], d6: [936, 438],
};

class TownScene extends Phaser.Scene {
    constructor() { super('Town'); }
    init(d) { this.townId = d.townId; this.onClose = d.onClose; }
    get t() { return G.objects[this.townId]; }
    create() {
        this.input.mouse.disableContextMenu();
        UI.sharp(this);
        this._modalDepth = 0; this._modals = 0;
        this.root = this.add.container(0, 0);
        this.build();
        this.input.keyboard.on('keydown', e => { if (e.key === 'Escape' && !UI.anyModal(this)) this.close(); });
    }
    close() {
        const t = this.t, h = Core.heroInTown(t);
        if (h && h.owner === t.owner) Core.learnGuild(h, t);
        this.scene.stop();
        this.onClose && this.onClose();
    }
    status(s) { if (this.statusText) this.statusText.setText(s || ''); }
    build() {
        this.root.removeAll(true);
        this.children.list.filter(o => o !== this.root).forEach(o => o.destroy());
        const t = this.t, F = FACTIONS[t.faction];
        // panorama
        this.add.image(0, 0, Towns.view(this, t.faction)).setOrigin(0);
        // the shadows fall on the ground, behind every building
        const shadows = this.add.container(0, 0);
        const order = ['walls', 'd7', 'hall', 'mage', 'silo', 'market', 'tavern', 'blacksmith', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'];
        for (const id of order) {
            let bid = id, lvl = 1, up = false;
            if (id === 'walls') { if (!t.built.fort) continue; lvl = t.built.castle ? 3 : t.built.citadel ? 2 : 1; bid = t.built.castle ? 'castle' : t.built.citadel ? 'citadel' : 'fort'; }
            else if (id === 'hall') { lvl = t.built.hall4 ? 4 : t.built.hall3 ? 3 : t.built.hall2 ? 2 : 1; bid = 'hall' + lvl; }
            else if (id === 'mage') { lvl = [5, 4, 3, 2, 1].find(l => t.built['mage' + l]) || 0; if (!lvl) continue; bid = 'mage' + lvl; }
            else if (/^d\d$/.test(id)) { if (!t.built[id]) continue; up = !!t.built['u' + id[1]]; }
            else if (!t.built[id]) continue;
            const [px, py] = TOWN_POS[id];
            const im = this.add.image(px, py, Towns.building(this, t.faction, id, lvl, up)).setOrigin(0.5, 1);
            if (id !== 'walls') {
                shadows.add(new Light.Cast(this, im, 0).follow(4).box);
                // only where the building is painted, as they stand in front of each other
                const pic = im.frame.source.image, k = pic.width / im.width, ctx = pic.getContext('2d');
                im.setInteractive({ useHandCursor: true, hitArea: new Phaser.Geom.Rectangle(0, 0, im.width, im.height), hitAreaCallback: (a, x, y) => a.contains(x, y) && ctx.getImageData(x * k, y * k, 1, 1).data[3] > 100 });
                const label = /^d\d$/.test(id) ? buildingName(t.faction, up ? 'u' + id[1] : id) : buildingName(t.faction, bid);
                im.on('pointerover', () => { im.setTint(0xffffd0); this.status(label); });
                im.on('pointerout', () => { im.clearTint(); this.status(''); });
                im.on('pointerup', (p) => { if (p.rightButtonReleased()) return; this.clickBuilding(id); });
                im.on('pointerdown', (p) => { if (!p.rightButtonDown()) return; const pop = UI.popup(this, UI.at(p).x, UI.at(p).y - 60, [label, BUILDINGS[up ? 'u' + id[1] : bid].d]); this.input.once('pointerup', () => pop.destroy()); });
            }
        }
        this.add.image(0, 0, Light.veil(this, 'veil_town', VW, 440)).setOrigin(0).setDisplaySize(VW, 440);
        // bottom panel
        UI.panel(this, 0, 440, VW, VH - 440, { plain: true });
        UI.text(this, 16, 452, t.name, 22, UI.GOLDS, { title: true });
        const inc = Core.townIncome(t);
        UI.text(this, 16, 482, `${F.name} · Income ${inc.gold} gold/day${t.builtToday ? ' · Already built today' : ''}`, 14, UI.DIM);
        // garrison & visitor
        const h = Core.heroInTown(t);
        const hero = h && h.owner === t.owner ? h : null;
        UI.text(this, 190, 512, 'Garrison', 14, UI.GOLDS);
        this.add.image(150, 548, 'town_' + t.faction).setDisplaySize(64, 46);
        this.gRow = new ArmyRow(this, 190, 530, t.garrison, { size: 58 });
        UI.text(this, 190, 596, hero ? `Visiting hero: ${hero.name}` : 'No visiting hero', 14, UI.GOLDS);
        const rows = [this.gRow];
        if (hero) {
            const pt = this.add.image(150, 650, Art.portrait(this, hero)).setDisplaySize(58, 64).setInteractive({ useHandCursor: true });
            pt.on('pointerup', () => this.openHero(hero));
            this.hRow = new ArmyRow(this, 190, 614, hero.army, { size: 58 });
            rows.push(this.hRow);
        } else this.hRow = null;
        this.link = new ArmyLink(this, rows, {
            mustKeep: arr => hero && arr === hero.army,
            onChange: () => this.refreshArmies(),
            onSelect: (sel) => this.updateArmyButtons(sel),
            onInfo: (s) => this.stackInfo(s),
        });
        // army buttons
        this.btnSplit = UI.button(this, 190, 684, 100, 30, 'Split', () => { if (this.link.sel) { this.link.splitMode = true; this.status('Click a slot to split into.'); } }, { size: 14 });
        this.btnUpg = UI.button(this, 296, 684, 100, 30, 'Upgrade', () => this.upgradeSel(), { size: 14 });
        this.btnDismiss = UI.button(this, 402, 684, 100, 30, 'Dismiss', () => this.dismissSel(), { size: 14 });
        this.updateArmyButtons(null);
        // service buttons
        const bx = 640, by = 470, bw = 180, bh = 38;
        const sb = (i, l, fn, dis) => UI.button(this, bx + (i % 2) * (bw + 8), by + Math.floor(i / 2) * (bh + 8), bw, bh, l, fn, { disabled: dis, size: 15 });
        sb(0, 'Build (Hall)', () => this.hallScreen());
        sb(1, 'Recruit Creatures', () => this.recruitScreen(), !t.built.fort);
        sb(2, 'Mage Guild', () => this.guildScreen(), !t.built.mage1);
        sb(3, 'Marketplace', () => this.marketScreen(), !t.built.market);
        sb(4, 'Tavern', () => this.tavernScreen(), !t.built.tavern);
        sb(5, 'Blacksmith', () => this.smithScreen(), !t.built.blacksmith);
        sb(6, 'Visiting Hero', () => hero && this.openHero(hero), !hero);
        sb(7, 'Leave Town', () => this.close());
        // resources
        this.resC = this.add.container(0, 0);
        this.statusText = UI.text(this, 830, 452, '', 14, UI.TXT, { origin: [0.5, 0] });
        this.refreshRes();
    }
    refreshRes() {
        this.resC.removeAll(true);
        const p = G.players[this.t.owner];
        RES.forEach((r, i) => {
            const x = 16 + i * 92, y = 736;
            this.resC.add(this.add.image(x + 10, y + 12, 'res_' + r).setScale(0.6));
            this.resC.add(UI.text(this, x + 24, y + 12, fmt(p.res[r]), 13, UI.TXT, { origin: [0, 0.5] }));
        });
        this.resC.add(UI.text(this, 1008, 748, Core.dateStr(), 13, UI.GOLDS, { origin: [1, 0.5] }));
    }
    refreshArmies() { this.gRow.refresh(); this.hRow && this.hRow.refresh(); this.updateArmyButtons(this.link.sel); }
    updateArmyButtons(sel) {
        const s = sel && sel.row.army[sel.i];
        this.btnSplit.setDisabled(!s || s.n < 2);
        this.btnUpg.setDisabled(!s || !Core.canUpgradeIn(this.t, s.cid));
        this.btnDismiss.setDisabled(!s);
    }
    async upgradeSel() {
        const sel = this.link.sel; if (!sel) return;
        const s = sel.row.army[sel.i], p = G.players[this.t.owner];
        const cost = Core.upgradeCost(s.cid, s.n), up = CREATURES[s.cid].upTo;
        const txt = Object.entries(cost).map(([k, v]) => `${fmt(v)} ${k}`).join(', ');
        if (!Core.canAfford(p, cost)) { await UI.msg(this, `Upgrading ${s.n} ${CREATURES[s.cid].name} to ${CREATURES[up].name} costs ${txt}. You cannot afford it.`); return; }
        if (await UI.confirm(this, `Upgrade ${s.n} ${CREATURES[s.cid].name} to ${CREATURES[up].name} for ${txt}?`, { icons: [{ key: Art.creature(this, up), scale: 0.6 }] })) {
            Core.pay(p, cost); s.cid = up; Sfx.play('coin');
            this.link.clear(); this.refreshArmies(); this.refreshRes();
        }
    }
    async dismissSel() {
        const sel = this.link.sel; if (!sel) return;
        const arr = sel.row.army, s = arr[sel.i];
        const hero = Core.heroInTown(this.t);
        if (hero && arr === hero.army && arr.filter(Boolean).length === 1) { await UI.msg(this, 'A hero must keep at least one stack.'); return; }
        if (await UI.confirm(this, `Dismiss ${s.n} ${CREATURES[s.cid].name}?`)) { arr[sel.i] = null; this.link.clear(); this.refreshArmies(); }
    }
    stackInfo(s) {
        const m = UI.modal(this, 320, 380, { title: CREATURES[s.cid].name });
        m.add(this.add.image(160, 140, Art.creature(this, s.cid)).setOrigin(0.5, 1).setScale(0.75));
        m.add(UI.text(this, 24, 150, UI.creatureInfo(this, s.cid, s.n).slice(1).join('\n'), 14, UI.TXT, { wrap: 280 }));
        m.add(UI.button(this, 105, 336, 110, 32, 'Close', () => m.close()));
    }
    openHero(h) {
        this.scene.pause();
        this.scene.launch('HeroScreen', { heroId: h.id, town: this.t.id, onClose: () => { this.scene.resume(); this.build(); } });
    }
    clickBuilding(id) {
        if (id === 'hall') this.hallScreen();
        else if (/^d\d$/.test(id)) this.recruitScreen(+id[1]);
        else if (id === 'mage') this.guildScreen();
        else if (id === 'tavern') this.tavernScreen();
        else if (id === 'market' || id === 'silo') this.marketScreen();
        else if (id === 'blacksmith') this.smithScreen();
    }

    // ---------------- build ----------------
    hallScreen() {
        const t = this.t;
        const m = UI.modal(this, 980, 660, { title: `Build in ${t.name}`, dim: 0.7 });
        const ids = ['hall2', 'hall3', 'hall4', 'fort', 'citadel', 'castle', 'tavern', 'market', 'silo', 'blacksmith', 'mage1', 'mage2', 'mage3', 'mage4', 'mage5',
            'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7'];
        // show only the next step of each upgrade chain
        const visible = ids.filter(id => {
            if (Core.buildState(t, id) === 'na') return false;
            if (/^hall[34]$/.test(id) && !t.built['hall' + (+id[4] - 1)]) return false;
            if (id === 'castle' && !t.built.citadel) return false;
            if (id === 'citadel' && !t.built.fort) return false;
            if (/^mage[2-5]$/.test(id) && !t.built['mage' + (+id[4] - 1)]) return false;
            if (/^u\d$/.test(id) && !t.built['d' + id[1]]) return false;
            if (id === 'hall2' && t.built.hall3) return false;
            if (id === 'hall3' && t.built.hall4) return false;
            if (id === 'fort' && t.built.citadel) return false;
            if (id === 'citadel' && t.built.castle) return false;
            if (/^mage[1-4]$/.test(id) && t.built['mage' + (+id[4] + 1)]) return false;
            return true;
        });
        const cols = 6, cw = 154, chh = 130;
        visible.forEach((id, i) => {
            const st = Core.buildState(t, id);
            const x = 20 + (i % cols) * (cw + 4), y = 50 + Math.floor(i / cols) * (chh + 6);
            const col = { built: 0xd8b040, ok: 0x30c030, res: 0xd03030, req: 0x606060, today: 0x4070d0 }[st];
            const bg = this.add.rectangle(x, y, cw, chh, 0x140c06, 0.9).setOrigin(0).setStrokeStyle(2, col);
            m.add(bg);
            let lid = id, lvl = 1, up = false;
            if (id.startsWith('hall')) { lid = 'hall'; lvl = +id[4]; }
            else if (id.startsWith('mage')) { lid = 'mage'; lvl = +id[4]; }
            else if (['fort', 'citadel', 'castle'].includes(id)) { lid = 'hall'; lvl = 2; }
            else if (/^u\d$/.test(id)) { lid = 'd' + id[1]; up = true; }
            const key = ['fort', 'citadel', 'castle'].includes(id) ? null : Towns.building(this, t.faction, lid, lvl, up);
            if (key) { const im = this.add.image(x + cw / 2, y + 96, key).setOrigin(0.5, 1); im.setScale(Math.min(1, 130 / im.width, 84 / im.height)); m.add(im); }
            else { const im = this.add.image(x + cw / 2, y + 92, 'town_' + t.faction).setOrigin(0.5, 1).setScale(0.6); m.add(im); }
            m.add(UI.text(this, x + cw / 2, y + 100, buildingName(t.faction, id), 13, st === 'built' ? '#f0d060' : UI.TXT, { origin: [0.5, 0], wrap: cw - 6, align: 'center' }));
            const z = this.add.zone(x, y, cw, chh).setOrigin(0).setInteractive({ useHandCursor: true });
            z.on('pointerup', () => this.buildDetail(id, () => { m.close(); this.build(); }));
            m.add(z);
        });
        m.add(UI.text(this, 20, 632, 'Green: can build · Red: not enough resources · Grey: requirements missing · Blue: already built today · Gold: built', 13, UI.DIM));
        m.add(UI.button(this, 850, 620, 110, 32, 'Close', () => m.close()));
    }
    async buildDetail(id, after) {
        const t = this.t, st = Core.buildState(t, id), b = BUILDINGS[id];
        const cost = buildingCost(t.faction, id);
        const missing = b.req.filter(r => !t.built[r]).map(r => buildingName(t.faction, r));
        let desc = b.d;
        if (b.tier) { const cid = FACTION_UNITS[t.faction][b.tier - 1][b.up ? 1 : 0]; const c = CREATURES[cid]; desc = `${b.up ? 'Upgrades' : 'Allows recruiting'} ${c.name} (growth ${c.grow}/week).`; }
        const lines = [desc, ''];
        if (st === 'built') lines.push('Already built.');
        else {
            lines.push('Cost: ' + Object.entries(cost).map(([k, v]) => `${fmt(v)} ${RES_NAME[k]}`).join(', '));
            if (missing.length) lines.push('Requires: ' + missing.join(', '));
            if (st === 'today') lines.push('You have already built in this town today.');
            if (st === 'res') lines.push('Not enough resources.');
        }
        const icons = [];
        if (b.tier) icons.push({ key: Art.creature(this, FACTION_UNITS[t.faction][b.tier - 1][b.up ? 1 : 0]), scale: 0.55 });
        if (st === 'ok') {
            if (await UI.confirm(this, lines.join('\n'), { title: buildingName(t.faction, id), icons, yes: 'Build', no: 'Cancel' })) {
                Core.build(t, id); Sfx.play('build');
                after();
            }
        } else await UI.msg(this, lines.join('\n'), { title: buildingName(t.faction, id), icons });
    }

    // ---------------- recruit ----------------
    recruitScreen(only) {
        const t = this.t, p = G.players[t.owner];
        const m = UI.modal(this, 900, 520, { title: 'Recruit Creatures', dim: 0.7 });
        const tiers = [1, 2, 3, 4, 5, 6, 7].filter(i => t.built['d' + i]);
        if (!tiers.length) m.add(UI.text(this, 450, 200, 'Build creature dwellings first (requires a Fort).', 16, UI.TXT, { origin: 0.5 }));
        tiers.forEach((tier, i) => {
            const x = 20 + (i % 4) * 216, y = 50 + Math.floor(i / 4) * 220;
            const cid = Core.townRecruitCid(t, tier), c = CREATURES[cid];
            const bg = this.add.rectangle(x, y, 208, 210, 0x140c06, 0.9).setOrigin(0).setStrokeStyle(2, only === tier ? 0xffe060 : 0x8a6a30);
            m.add(bg);
            m.add(UI.text(this, x + 104, y + 6, c.name, 16, UI.GOLDS, { origin: [0.5, 0] }));
            const im = this.add.image(x + 104, y + 140, Art.creature(this, cid)).setOrigin(0.5, 1).setScale(0.75);
            m.add(im);
            m.add(UI.text(this, x + 10, y + 146, `Available: ${t.avail[tier - 1]}`, 14, UI.TXT));
            m.add(UI.text(this, x + 10, y + 164, `Cost: ${c.cost}g${c.extra ? ' +' + Object.entries(c.extra).map(([k, v]) => v + ' ' + k).join(' ') : ''}`, 13, UI.DIM));
            m.add(UI.text(this, x + 10, y + 182, `Growth: ${Core.growth(t, tier)}/week`, 13, UI.DIM));
            const z = this.add.zone(x, y, 208, 210).setOrigin(0).setInteractive({ useHandCursor: true });
            z.on('pointerup', async (pp) => {
                if (pp.rightButtonReleased()) return;
                const max = Core.maxAfford(p, cid, t.avail[tier - 1]);
                if (t.avail[tier - 1] <= 0) { await UI.msg(this, `No ${c.name} are available this week.`); return; }
                if (max <= 0) { await UI.msg(this, `You cannot afford any ${c.name}.`); return; }
                const n = await UI.amount(this, `Recruit ${c.name}`, max, { render: v => `Recruit ${v} ${c.name}\nCost: ${fmt(v * c.cost)} gold${c.extra ? ' + ' + Object.entries(c.extra).map(([k, x]) => x * v + ' ' + k).join(', ') : ''}`, ok: 'Recruit' });
                if (n > 0) {
                    if (!Core.recruit(p, t, tier, n, cid)) await UI.msg(this, 'There is no room in the garrison or the visiting hero\'s army.');
                    else Sfx.play('coin');
                    m.close(); this.build(); this.recruitScreen(only);
                }
            });
            z.on('pointerdown', (pp) => { if (!pp.rightButtonDown()) return; const pop = UI.popup(this, UI.at(pp).x, UI.at(pp).y - 120, UI.creatureInfo(this, cid)); this.input.once('pointerup', () => pop.destroy()); });
            m.add(z);
        });
        m.add(UI.button(this, 300, 474, 140, 34, 'Recruit All', () => {
            let any = false;
            for (let tier = 7; tier >= 1; tier--) { if (!t.built['d' + tier]) continue; const cid = Core.townRecruitCid(t, tier); const n = Core.maxAfford(p, cid, t.avail[tier - 1]); if (n > 0 && Core.recruit(p, t, tier, n, cid)) any = true; }
            if (any) Sfx.play('coin');
            m.close(); this.build();
        }));
        m.add(UI.button(this, 460, 474, 140, 34, 'Close', () => m.close()));
    }

    // ---------------- mage guild ----------------
    guildScreen() {
        const t = this.t;
        const m = UI.modal(this, 700, 560, { title: 'Mage Guild', dim: 0.7 });
        for (let l = 1; l <= 5; l++) {
            const y = 50 + (5 - l) * 96;
            m.add(UI.text(this, 24, y + 30, `Level ${l}`, 16, t.built['mage' + l] ? UI.GOLDS : UI.DIM, { title: true }));
            if (l > MAGE_LEVELS[t.faction]) { m.add(UI.text(this, 140, y + 30, '(not available to this town)', 14, UI.DIM)); continue; }
            if (!t.built['mage' + l]) { m.add(UI.text(this, 140, y + 30, '(not built)', 14, UI.DIM)); continue; }
            t.guild[l - 1].forEach((s, i) => {
                const x = 140 + i * 180;
                const im = this.add.image(x + 24, y + 40, Art.spell(this, s)).setInteractive({ useHandCursor: true });
                im.on('pointerdown', (p) => { const pop = UI.popup(this, UI.at(p).x, UI.at(p).y - 80, [SPELLS[s].name, `Level ${SPELLS[s].lvl}, cost ${SPELLS[s].cost}`, spellDesc(s, null)]); this.input.once('pointerup', () => pop.destroy()); });
                m.add(im);
                m.add(UI.text(this, x + 54, y + 30, SPELLS[s].name, 14, UI.TXT, { wrap: 120 }));
            });
        }
        m.add(UI.text(this, 24, 516, 'Visiting heroes learn these spells (level 3+ requires Wisdom).', 13, UI.DIM));
        m.add(UI.button(this, 570, 512, 110, 34, 'Close', () => m.close()));
    }

    // ---------------- market ----------------
    marketScreen() {
        const p = G.players[this.t.owner];
        const m = UI.modal(this, 640, 440, { title: 'Marketplace', dim: 0.7 });
        m.add(UI.text(this, 320, 46, `Markets owned: ${Core.marketCount(p)} (more markets give better rates)`, 14, UI.DIM, { origin: [0.5, 0] }));
        const rs = RES.filter(r => r !== 'gold');
        rs.forEach((r, i) => {
            const y = 80 + i * 52;
            m.add(this.add.image(40, y + 18, 'res_' + r));
            m.add(UI.text(this, 70, y + 8, `${RES_NAME[r]}: ${p.res[r]}`, 15, UI.TXT));
            const buy = Core.buyPrice(p, r), sell = Core.sellPrice(p, r);
            m.add(UI.button(this, 240, y + 2, 170, 32, `Buy 1 for ${buy}g`, async () => {
                const max = Math.floor(p.res.gold / buy);
                if (max <= 0) return;
                const n = await UI.amount(this, `Buy ${RES_NAME[r]}`, max, { start: 1, render: v => `Buy ${v} ${RES_NAME[r]} for ${fmt(v * buy)} gold`, ok: 'Buy' });
                if (n > 0) { p.res.gold -= n * buy; p.res[r] += n; Sfx.play('coin'); }
                m.close(); this.refreshRes(); this.marketScreen();
            }, { size: 13, disabled: p.res.gold < buy }));
            m.add(UI.button(this, 420, y + 2, 170, 32, `Sell 1 for ${sell}g`, async () => {
                const n = await UI.amount(this, `Sell ${RES_NAME[r]}`, p.res[r], { start: 1, render: v => `Sell ${v} ${RES_NAME[r]} for ${fmt(v * sell)} gold`, ok: 'Sell' });
                if (n > 0) { p.res.gold += n * sell; p.res[r] -= n; Sfx.play('coin'); }
                m.close(); this.refreshRes(); this.marketScreen();
            }, { size: 13, disabled: p.res[r] <= 0 }));
        });
        m.add(UI.text(this, 24, 402, `Gold: ${fmt(p.res.gold)}`, 15, UI.GOLDS));
        m.add(UI.button(this, 510, 396, 110, 32, 'Close', () => m.close()));
    }

    // ---------------- tavern ----------------
    tavernScreen() {
        const t = this.t, p = G.players[t.owner];
        const m = UI.modal(this, 640, 430, { title: 'Tavern', dim: 0.7 });
        const occupied = !!Core.heroAt(t.x, t.y);
        const offers = (p.tavern || []).filter(tpl => !G.heroTpl[tpl].used).map(tpl => ({ tpl })).concat((p.retreat || []).map(h => ({ inst: h })));
        if (!offers.length) m.add(UI.text(this, 320, 160, 'No heroes are available for hire this week.', 15, UI.TXT, { origin: 0.5 }));
        offers.slice(0, 4).forEach((o, i) => {
            const x = 20 + i * 152;
            const name = o.tpl ? G.heroTpl[o.tpl].name : o.inst.name, cls = o.tpl ? G.heroTpl[o.tpl].cls : o.inst.cls;
            const key = o.tpl ? Art.portraitTpl(this, o.tpl) : Art.portrait(this, o.inst);
            m.add(this.add.image(x + 70, 110, key).setScale(1.3));
            m.add(UI.text(this, x + 70, 156, name, 15, UI.GOLDS, { origin: [0.5, 0] }));
            m.add(UI.text(this, x + 70, 176, `${o.inst ? 'Level ' + o.inst.lvl + ' ' : ''}${CLASSES[cls].name}`, 13, UI.TXT, { origin: [0.5, 0] }));
            m.add(UI.text(this, x + 70, 194, `${FACTIONS[CLASSES[cls].faction].name}${o.inst ? ' (returning)' : ''}`, 12, UI.DIM, { origin: [0.5, 0] }));
            m.add(UI.button(this, x + 15, 230, 110, 34, 'Hire', () => {
                if (occupied) { UI.msg(this, 'A hero is already visiting this town. Move them out first.'); return; }
                if (p.heroes.length >= 8) { UI.msg(this, 'You cannot command more than 8 heroes.'); return; }
                if (p.res.gold < 2500) { UI.msg(this, 'You need 2500 gold to hire a hero.'); return; }
                let h;
                if (o.tpl) h = Core.hireHero(p, t, o.tpl);
                else {
                    h = o.inst; p.res.gold -= 2500; p.retreat = p.retreat.filter(x => x !== h);
                    if (!h.army.some(Boolean)) h.army[0] = { cid: FACTION_UNITS[h.faction][0][0], n: 10 };
                    h.x = t.x; h.y = t.y; h.mp = Core.maxMove(h); h.owner = p.id;
                    G.heroes[h.id] = h; p.heroes.push(h.id);
                    Core.learnGuild(h, t);
                }
                if (h) { Sfx.play('coin'); m.close(); this.build(); }
            }, { disabled: occupied || p.res.gold < 2500 }));
        });
        const rumors = ['They say the dragons in the mountains guard great treasure.', 'A wise traveller always visits the windmills on Monday.', 'Rumor has it the neutral towns pay well in gold to whoever holds them.', 'Heroes who drink from a magic well regain their spell points.', 'Some say a Tree of Knowledge grows somewhere on this land.', 'The Arena makes a hero stronger, if they survive its guards.'];
        m.add(UI.text(this, 320, 300, `"${rumors[(G.day + t.x) % rumors.length]}"`, 14, UI.DIM, { origin: [0.5, 0], wrap: 580, align: 'center' }));
        m.add(UI.text(this, 320, 344, 'Hiring costs 2500 gold. New heroes appear every week.', 13, UI.TXT, { origin: [0.5, 0] }));
        m.add(UI.button(this, 265, 384, 110, 32, 'Close', () => m.close()));
    }

    // ---------------- blacksmith ----------------
    smithScreen() {
        const t = this.t, p = G.players[t.owner], h = Core.heroInTown(t);
        const m = UI.modal(this, 560, 330, { title: 'Blacksmith', dim: 0.7 });
        if (!h) m.add(UI.text(this, 280, 50, 'A hero must visit the town to buy war machines.', 14, UI.DIM, { origin: [0.5, 0] }));
        Object.entries(WAR_MACHINES).forEach(([k, w], i) => {
            const x = 40 + i * 250;
            m.add(this.add.image(x + 100, 170, Art.creature(this, k)).setOrigin(0.5, 1).setScale(0.8));
            m.add(UI.text(this, x + 100, 176, `${w.name} — ${w.cost} gold`, 15, UI.GOLDS, { origin: [0.5, 0] }));
            m.add(UI.text(this, x + 100, 198, w.d, 13, UI.TXT, { origin: [0.5, 0], wrap: 220, align: 'center' }));
            const owned = h && h.machines[k];
            m.add(UI.button(this, x + 45, 236, 110, 32, owned ? 'Owned' : 'Buy', () => {
                if (p.res.gold < w.cost) { UI.msg(this, 'Not enough gold.'); return; }
                p.res.gold -= w.cost; h.machines[k] = 1; Sfx.play('coin'); m.close(); this.refreshRes(); this.smithScreen();
            }, { disabled: !h || owned || p.res.gold < w.cost }));
        });
        m.add(UI.button(this, 225, 284, 110, 32, 'Close', () => m.close()));
    }
}

function spellDesc(sid, h) {
    const sp = SPELLS[sid];
    let pw = h ? Core.stat(h, 'pow') : 1;
    const amt = sp.base !== undefined ? Math.round((sp.base + sp.per * pw) * (1 + (h ? Core.skillVal(h, 'sorcery') + Core.artBonus(h, 'spell') : 0) / 100)) : 0;
    return sp.d.replace('{dmg}', h ? String(amt) : `${sp.base}+${sp.per}×Power`);
}
