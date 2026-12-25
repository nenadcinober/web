document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('ask-form');
    const input = document.getElementById('command-input');
    const output = document.getElementById('output');

    // Helper to escape HTML in user input to prevent XSS in the query echo
    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Croatian locale for every date/time and number rendered on the page
    const LOCALE = 'hr-HR';

    // Status bar clock
    const clock = document.getElementById('clock');
    function updateClock() {
        const now = new Date();
        clock.textContent = now.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
    }
    updateClock();
    setInterval(updateClock, 30000);

    // scroll=true positions the element at the top of the viewport — used for
    // user-typed queries so the answer unfolds below. The on-load news must NOT
    // scroll, or the tiles get pushed out of view before the user sees them.
    function addOutput(html, className = '', scroll = false) {
        const div = document.createElement('div');
        div.innerHTML = html;
        if (className) {
            div.classList.add(className);
        }
        output.appendChild(div);
        if (scroll) div.scrollIntoView({ block: 'start' });
        return div;
    }

    // The WP sliding-dots progress indicator
    function addLoading() {
        const div = document.createElement('div');
        div.className = 'progress';
        div.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
        output.appendChild(div);
        return div;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const command = input.value;
        input.value = '';

        if (command.trim() === '') return;

        if (['clear', 'ocisti', 'očisti'].includes(command.trim().toLowerCase())) {
            output.innerHTML = '';
            return;
        }

        // Each query replaces the previous output (on-load news or earlier answer)
        output.innerHTML = '';

        // Echo the query, metro-style: lowercase, accent color
        addOutput(escapeHtml(command.toLowerCase()), 'query', true);
        await processCommand(command);
    });

    async function processCommand(command) {
        const loadingEl = addLoading();

        try {
            const response = await fetch(`https://worker1.nenad-c1f.workers.dev/?source=${encodeURIComponent(command)}`);

            loadingEl.remove();

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const text = await response.text();
            addOutput(text, 'response');
        } catch (error) {
            if (loadingEl.parentNode) loadingEl.remove();
            addOutput(`greška: ${error.message}`, 'response');
        }
    }

    function formatPct5d(pct) {
        if (pct === null || Number.isNaN(pct)) return '';
        const sign = pct >= 0 ? '+' : '';
        const value = pct.toLocaleString(LOCALE, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        return `${sign}${value}% u 5 dana`;
    }

    async function fetchPrice(url, field) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url} -> ${response.status}`);
        const price = parseFloat((await response.json())[field]);
        if (!(price > 0)) throw new Error('Invalid price');
        return price;
    }

    // TradingView lets browsers read its quotes directly. The Worker is only the fallback, because
    // Cboe and Yahoo often refuse requests from Cloudflare.
    async function fetchSP500() {
        try {
            return await fetchPrice('https://scanner.tradingview.com/symbol?symbol=SP:SPX&fields=close', 'close')
                .catch(() => fetchPrice('https://worker1.nenad-c1f.workers.dev/?cmd=sp500', 'price'));
        } catch (error) {
            console.error('Failed to fetch S&P 500:', error.message);
            throw error;
        }
    }

    async function fetchSP500Historical() {
        // Get historical data from worker
        const url = 'https://worker1.nenad-c1f.workers.dev/?cmd=sp500history';

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Worker history error');
            const data = await response.json();
            return data.history || [];
        } catch (error) {
            return [];
        }
    }

    // Whether the New York exchange has a session on a date (its regular holidays, not the rare extra ones)
    function isTradingDay(year, month, day) {
        const date = new Date(Date.UTC(year, month - 1, day));
        const weekday = date.getUTCDay();
        if (weekday === 0 || weekday === 6) return false;

        // A fixed holiday on a Sunday is kept on Monday, one on a Saturday on Friday
        const fixed = [[1, 1], [6, 19], [7, 4], [12, 25]].some(([m, d]) => m === month
            && (d === day || (weekday === 1 && d === day - 1) || (weekday === 5 && d === day + 1)));
        const nth = Math.ceil(day / 7);
        const floating = weekday === 1
            ? (month === 1 && nth === 3) || (month === 2 && nth === 3) || (month === 5 && day > 24) || (month === 9 && nth === 1)
            : weekday === 4 && month === 11 && nth === 4;

        // Good Friday, two days before Easter by the Gregorian reckoning (good for 1900-2099)
        const a = year % 19;
        const moon = (19 * a + 24) % 30;
        const e = (2 * (year % 4) + 4 * (year % 7) + 6 * moon + 5) % 7;
        let easter = 22 + moon + e; // as a day of March
        if (easter === 57 || (easter === 56 && moon === 28 && a > 10)) easter -= 7;
        const goodFriday = date.getTime() === Date.UTC(year, 2, easter - 2);

        return !fixed && !floating && !goodFriday;
    }

    // S&P 500 change over the last 5 sessions, as a ratio, from Binance's SPY contract. It follows
    // the index to within a few tenths of a percent, and browsers may read it directly.
    async function fetchSpyRatio5d() {
        const response = await fetch('https://fapi.binance.com/fapi/v1/klines?symbol=SPYUSDT&interval=1h&limit=300');
        if (!response.ok) throw new Error('SPY klines');
        const bars = await response.json();
        const format = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York', hourCycle: 'h23',
            year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'
        });
        const newYork = time => {
            const t = Object.fromEntries(format.formatToParts(time).map(p => [p.type, Number(p.value)]));
            return { session: isTradingDay(t.year, t.month, t.day), minutes: t.hour * 60 + t.minute };
        };
        const now = Date.now();
        // The contract trades round the clock; the exchange closes at 16:00, with the 15:00 bar
        const closes = bars.filter(bar => {
            const start = newYork(bar[0]);
            return bar[6] < now && start.session && start.minutes === 15 * 60;
        }).map(bar => parseFloat(bar[4]));
        const clock = newYork(now);
        const open = clock.session && clock.minutes >= 9 * 60 + 30 && clock.minutes < 16 * 60;
        if (open) closes.push(parseFloat(bars.at(-1)[4])); // today's session so far
        return closes.at(-1) / closes.at(-6);
    }

    // The close 5 sessions back changes once a day, so it isn't asked for with every price
    let spClose5d = null;
    let spClose5dUntil = 0;
    async function fetchSP500Close5dBack(currentSp) {
        if (Date.now() < spClose5dUntil) return spClose5d;
        const history = await fetchSP500Historical();
        let close = parseFloat(history[5]?.close);
        if (!(close > 0)) close = currentSp / await fetchSpyRatio5d().catch(() => NaN);
        spClose5d = close > 0 ? close : null;
        spClose5dUntil = Date.now() + (spClose5d ? 10 : 1) * 60 * 1000;
        return spClose5d;
    }

    function formatCountdown(diffMs) {
        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        let timeString = '';
        if (days > 0) timeString += `${days} d `;
        if (hours > 0) timeString += `${hours} h `;
        return timeString + `${minutes} min`;
    }

    function setTile(valueId, changeId, value, change) {
        document.getElementById(valueId).textContent = value;
        document.getElementById(changeId).textContent = change;
    }

    async function fetchMarketQuotes() {
        await Promise.all([
            (async () => {
                try {
                    const [btcTickerRes, btcKlinesRes] = await Promise.all([
                        fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT'),
                        fetch('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=8')
                    ]);

                    if (!btcTickerRes.ok) throw new Error('BTC ticker');
                    if (!btcKlinesRes.ok) throw new Error('BTC klines');

                    const btcTicker = await btcTickerRes.json();
                    const btcKlines = await btcKlinesRes.json();
                    const btcNow = parseFloat(btcTicker.price);
                    let btcPct5d = null;
                    if (Array.isArray(btcKlines) && btcKlines.length >= 6) {
                        const close5dBack = parseFloat(btcKlines[btcKlines.length - 6][4]);
                        if (close5dBack > 0) {
                            btcPct5d = ((btcNow - close5dBack) / close5dBack) * 100;
                        }
                    }
                    const btcPriceStr = btcNow.toLocaleString(LOCALE, {
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                    });
                    setTile('btc-value', 'btc-change', btcPriceStr, formatPct5d(btcPct5d));
                } catch (error) {
                    setTile('btc-value', 'btc-change', '—', 'nedostupno');
                }
            })(),
            (async () => {
                try {
                    const currentSp = await fetchSP500();
                    const close5dBack = await fetchSP500Close5dBack(currentSp);
                    const spPct5d = close5dBack ? ((currentSp - close5dBack) / close5dBack) * 100 : null;

                    if (!currentSp) {
                        setTile('sp500-value', 'sp500-change', '—', 'nedostupno');
                    } else {
                        const spStr = currentSp.toLocaleString(LOCALE, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        });
                        setTile('sp500-value', 'sp500-change', spStr, formatPct5d(spPct5d));
                    }
                } catch (error) {
                    setTile('sp500-value', 'sp500-change', '—', 'nedostupno');
                }
            })()
        ]);
    }

    fetchMarketQuotes();
    setInterval(fetchMarketQuotes, 10000);

    // Hajduk next match — the Worker proxies TheSportsDB (?cmd=hajduk, edge-cached
    // 1h) and returns { opponent, timestamp, home, type, kickoff }. Fetched once
    // per page load; only the countdown re-renders every minute.
    let hajdukGame = null;

    function renderHajdukTile() {
        if (!hajdukGame) return;
        const start = new Date(hajdukGame.timestamp * 1000);
        const diff = start - new Date();
        // Kickoff rendered from the timestamp (not the Worker's `kickoff` string)
        // so it lands in the visitor's own timezone, formatted Croatian-style.
        const when = start.toLocaleString(LOCALE, {
            weekday: 'short',
            day: 'numeric',
            month: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        const detail = [
            diff > 0 ? `za ${formatCountdown(diff)}` : 'uživo',
            when,
            hajdukGame.type,
            hajdukGame.home ? 'doma' : 'u gostima'
        ].filter(Boolean).join(' · ');
        setTile('hajduk-opponent', 'hajduk-countdown', `${hajdukGame.home ? 'vs' : '@'} ${hajdukGame.opponent}`, detail);
    }

    async function initHajdukTile() {
        try {
            const response = await fetch('https://worker1.nenad-c1f.workers.dev/?cmd=hajduk');
            if (!response.ok) throw new Error('Worker error');
            const data = await response.json();
            if (!data || !data.timestamp || !data.opponent) throw new Error('No upcoming game');
            hajdukGame = data;
            renderHajdukTile();
            setInterval(renderHajdukTile, 60000);
        } catch (error) {
            setTile('hajduk-opponent', 'hajduk-countdown', 'nema termina', '');
        }
    }

    initHajdukTile();

    // UFC next event — the Worker scrapes ufc.com/events (?cmd=ufc, edge-cached
    // 1h) and returns { event, fight, timestamp, location }. Fetched once per
    // page load; only the countdown re-renders every minute.
    let ufcEvent = null;

    function renderUfcTile() {
        if (!ufcEvent) return;
        const start = new Date(ufcEvent.timestamp * 1000);
        const diff = start - new Date();
        const when = start.toLocaleString(LOCALE, {
            weekday: 'short',
            day: 'numeric',
            month: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        const detail = [
            diff > 0 ? `za ${formatCountdown(diff)}` : 'uživo',
            when,
            ufcEvent.event,
            ufcEvent.location
        ].filter(Boolean).join(' · ');
        setTile('ufc-fight', 'ufc-countdown', ufcEvent.fight, detail);
    }

    async function initUfcTile() {
        try {
            const response = await fetch('https://worker1.nenad-c1f.workers.dev/?cmd=ufc');
            if (!response.ok) throw new Error('Worker error');
            const data = await response.json();
            if (!data || !data.timestamp || !data.fight) throw new Error('No upcoming event');
            ufcEvent = data;
            renderUfcTile();
            setInterval(renderUfcTile, 60000);
        } catch (error) {
            setTile('ufc-fight', 'ufc-countdown', '—', 'nedostupno');
        }
    }

    initUfcTile();

    // On page load, show Hajduk news as if the user typed "hajduk".
    // Cached in localStorage for 30 min; the worker also caches the Gemini
    // answer at the edge, so a cold load is still cheap and fast.
    const HAJDUK_NEWS_CACHE_KEY = 'hajduk-news';
    const HAJDUK_NEWS_TTL = 30 * 60 * 1000;

    async function showHajdukNewsOnLoad() {
        addOutput('hajduk', 'query');

        try {
            const cached = JSON.parse(localStorage.getItem(HAJDUK_NEWS_CACHE_KEY));
            if (cached && cached.text && Date.now() - cached.time < HAJDUK_NEWS_TTL) {
                addOutput(cached.text, 'response');
                return;
            }
        } catch (_) { /* corrupt/missing cache, fall through to fetch */ }

        const loadingEl = addLoading();

        try {
            const response = await fetch('https://worker1.nenad-c1f.workers.dev/?source=Hajduk&cached=1');
            loadingEl.remove();
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const text = await response.text();
            addOutput(text, 'response');
            try {
                localStorage.setItem(HAJDUK_NEWS_CACHE_KEY, JSON.stringify({ time: Date.now(), text }));
            } catch (_) { /* storage full/disabled — still displayed */ }
        } catch (error) {
            if (loadingEl.parentNode) loadingEl.remove();
            addOutput(`greška: ${error.message}`, 'response');
        }
    }

    showHajdukNewsOnLoad();
});
