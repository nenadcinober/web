'use strict';

// Finding the other player and talking to him. GitHub Pages cannot run a server, so the free
// PeerJS cloud server only introduces the two browsers; the match then goes directly between
// them over a WebRTC data channel.
//
// Everyone first tries to register one well-known "lobby" id. Whoever gets it waits there and
// will host; the next visitor finds it taken and connects to it. Once paired, the host gives
// the id back (disconnect() keeps the data channel), so the next two can meet. A private room
// is the same with the room code in the id.

const LOBBY = 'cinober-football-v5-';         // new version when messages change, so old pages do not meet new ones
const NO_SERVER = 'Ne mogu do servera za spajanje.\nProvjeri vezu i pokušaj ponovo.';
const CONNECT_MS = 12000, SILENCE_MS = 12000;

const Net = {
  peer: null,
  conn: null,
  searching: false,
  playing: false,
  rtt: 0,                                     // smoothed round trip, ms
  on: {},                                     // status(text) ready({ role, team }) fail(text) data(message) close()

  emit(name, arg) { if (this.on[name]) this.on[name](arg); },

  start(room, team) {
    this.leave();
    if (typeof Peer === 'undefined') {        // the library did not load
      this.emit('fail', NO_SERVER);
      return;
    }
    this.room = room;
    this.team = team;                         // each side tells the other which one it plays
    this.lobby = LOBBY + (room || 'public');
    this.searching = true;
    this.claim();
  },

  open(id) {
    const peer = this.peer = id ? new Peer(id, { debug: 0 }) : new Peer({ debug: 0 });
    peer.on('error', e => {
      if (peer !== this.peer || this.playing) return;
      if (e.type === 'unavailable-id') this.join();
      else if (e.type === 'peer-unavailable') this.retry();
      else {
        this.leave();
        this.emit('fail', NO_SERVER);
      }
    });
    return peer;
  },

  claim() {
    if (!this.searching) return;
    this.emit('status', 'Spajam se…');
    const peer = this.open(this.lobby);
    peer.on('open', () => this.emit('status', this.room ? 'Soba je otvorena. Čekam prijatelja…' : 'Čekam protivnika…'));
    peer.on('connection', conn => {
      conn.on('open', () => {
        if (this.playing) {                   // two came at once: the second one looks again
          conn.send({ t: 'busy' });
          setTimeout(() => conn.close(), 300);
          return;
        }
        conn.send({ t: 'hello', team: this.team });
        peer.disconnect();
        this.begin('host', conn, conn.metadata && conn.metadata.team);
      });
    });
  },

  join() {
    this.peer.destroy();
    this.emit('status', 'Protivnik pronađen, spajam se…');
    const peer = this.open();
    peer.on('open', () => {
      // unordered: a late snapshot must not hold up the newer ones behind it
      const conn = peer.connect(this.lobby, { serialization: 'json', reliable: false, metadata: { team: this.team } });
      const late = setTimeout(() => { if (peer === this.peer && !this.playing) this.retry(); }, CONNECT_MS);
      conn.on('data', d => {
        if (this.playing || peer !== this.peer) return;
        if (d.t !== 'busy' && d.team === undefined) return;       // overtook the hello
        clearTimeout(late);
        if (d.t === 'busy') this.retry();
        else this.begin('guest', conn, d.team);
      });
    });
  },

  // the one who was waiting has gone or is taken: start over
  retry() {
    if (!this.searching) return;
    const old = this.peer;
    this.peer = null;
    if (old) old.destroy();
    setTimeout(() => { if (!this.peer) this.claim(); }, 600 + Math.random() * 900);
  },

  begin(role, conn, team) {
    Object.assign(this, { playing: true, searching: false, conn, rtt: 0, heard: performance.now() });
    conn.on('data', d => {
      if (conn !== this.conn) return;
      this.heard = performance.now();
      if (d.t === 'ping') this.send({ t: 'pong', at: d.at });
      else if (d.t === 'pong') {
        const rtt = performance.now() - d.at;
        this.rtt = this.rtt ? this.rtt * 0.7 + rtt * 0.3 : rtt;
      } else this.emit('data', d);
    });
    const lost = () => { if (conn === this.conn) this.lost(); };
    conn.on('close', lost);
    conn.on('error', lost);
    // timers go on in a background tab, where the game itself stands still
    this.beat = setInterval(() => {
      if (performance.now() - this.heard > SILENCE_MS) lost();
      else this.send({ t: 'ping', at: performance.now(), team: this.team });     // in case the hello was lost
    }, 1000);
    this.emit('ready', { role, team });
  },

  lost() {
    if (!this.playing) return;
    this.leave();
    this.emit('close');
  },

  send(d) { if (this.conn && this.conn.open) this.conn.send(d); },

  leave() {
    const { conn, peer } = this;
    clearInterval(this.beat);
    Object.assign(this, { conn: null, peer: null, playing: false, searching: false });
    if (conn) conn.close();
    if (peer) peer.destroy();
  },
};
