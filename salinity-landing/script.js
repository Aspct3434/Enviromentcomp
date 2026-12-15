{
  const $ = id => document.getElementById(id);

  // FAO Irrigation and Drainage Paper 29: average root-zone salinity (ECe) is about
  // X × irrigation water salinity (ECw), where X depends on the leaching fraction:
  // the share of applied water that drains below the roots. Below 5% we extrapolate.
  const lfTable = [[0, 5.2], [.05, 3.2], [.10, 2.1], [.15, 1.6], [.20, 1.3], [.25, 1.2], [.30, 1.0], [.40, .9], [.50, .8], [.60, .7], [.70, .6]];
  const factor = lf => {
    if (lf <= 0) return lfTable[0][1];
    for (let i = 1; i < lfTable.length; i++) {
      const [x1, y1] = lfTable[i];
      const [x0, y0] = lfTable[i - 1];
      if (lf <= x1) return y0 + (y1 - y0) * (lf - x0) / (x1 - x0);
    }
    return lfTable[lfTable.length - 1][1];
  };
  // smallest leaching fraction whose factor is at or under `ratio`, or null if none in range
  const minLf = (ratio, lo = .05, hi = .6, step = .005) => {
    for (let l = lo; l <= hi + 1e-9; l += step) if (factor(l) <= ratio + 1e-9) return l;
    return null;
  };

  /* ---------- Navigation ---------- */
  const nav = () => {
    const hdr = $('hdr');
    const btn = $('menu-btn');
    const links = $('links');
    const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const setOpen = open => {
      links.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', () => setOpen(!links.classList.contains('open')));
    links.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

    const byId = new Map([...links.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        byId.forEach(a => a.classList.remove('on'));
        byId.get(en.target.id)?.classList.add('on');
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((a, id) => { const s = $(id); if (s) spy.observe(s); });
  };

  /* ---------- Hero hotspots ---------- */
  const hero = () => {
    const info = {
      drip: ['Drip line', 'Delivers water straight to the roots. MilhSense sets how long it runs each night, including any extra water needed to flush salt down.'],
      crust: ['Salt crust', 'Water evaporates from the hot surface and leaves its salt behind as a white crust. By the time it shows, the root zone below is usually salty too.'],
      roots: ['Root zone', 'Where the crop drinks. MilhSense keeps the salt here below the crop’s tolerance limit, all season long.'],
      probe: ['Soil probe', 'Measures salinity and moisture at 30 and 60 cm every hour. Solar-powered, and sends readings by low-power radio.'],
      water: ['Water sensor', 'Clamped on the pump outlet. Checks the salinity of every irrigation, so a well turning saltier is caught the same day.'],
      gw: ['Saline groundwater', 'Farms here depend on groundwater, which is often brackish. Every irrigation carries some of that salt into the soil.']
    };
    const scene = $('scene');
    const pop = $('pop');
    let open = null;
    const close = () => {
      if (!open) return;
      open.setAttribute('aria-expanded', 'false');
      open = null;
      pop.hidden = true;
    };
    scene.querySelectorAll('.tag').forEach(t => t.setAttribute('aria-expanded', 'false'));
    scene.addEventListener('click', e => {
      const t = e.target.closest('.tag');
      if (!t) { if (!e.target.closest('.pop')) close(); return; }
      if (open === t) { close(); return; }
      close();
      const [title, body] = info[t.dataset.hs];
      $('pop-t').textContent = title;
      $('pop-b').textContent = body;
      pop.hidden = false;
      open = t;
      t.setAttribute('aria-expanded', 'true');
      const W = scene.clientWidth;
      const H = scene.clientHeight;
      const cx = t.offsetLeft + (t.classList.contains('tag-r') ? t.offsetWidth / 2 : 0);
      const cy = t.offsetTop;
      const pw = pop.offsetWidth;
      const ph = pop.offsetHeight;
      const left = Math.min(Math.max(cx - pw / 2, 8), W - pw - 8);
      let top = cy + 24;
      if (top + ph > H - 8) top = cy - 24 - ph;
      pop.style.left = `${left}px`;
      pop.style.top = `${Math.max(8, top)}px`;
    });
    $('pop-x').addEventListener('click', e => {
      e.stopPropagation();
      const t = open;
      close();
      t?.focus();
    });
    document.addEventListener('click', e => { if (!scene.contains(e.target)) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    addEventListener('resize', close);
  };

  /* ---------- Live demo: a simulated summer ---------- */
  const demo = () => {
    const D = 120;
    const JUMP = 74; // day Well 2 turns saltier
    const dayLabel = i => new Date(2026, 3, 15 + i).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const months = [[16, 'May'], [47, 'Jun'], [77, 'Jul'], [108, 'Aug']];

    // reference evapotranspiration, mm/day: spring-to-summer rise plus two heat waves
    const base = i => 6.2 + 3.4 * (1 - Math.cos(Math.PI * Math.min(i, 95) / 95)) / 2 - (i > 95 ? (i - 95) * .015 : 0);
    const hw = i => 2.2 * Math.exp(-(((i - 54) / 3.2) ** 2)) + 1.8 * Math.exp(-(((i - 87) / 2.8) ** 2));
    const et0 = i => base(i) + hw(i) + .25 * Math.sin(i * 1.7) + .15 * Math.sin(i * .63 + 1);

    const wells = [
      { name: 'Well 1', ec: () => 1.8 },
      { name: 'Well 2', ec: i => (i < JUMP ? 3.2 : 4.4) }
    ];
    const blocks = [
      { name: 'Block 1', crop: 'Date palms', t: 4.0, kc: .95, well: 0, e0: 2.2 },
      { name: 'Block 2', crop: 'Date palms', t: 4.0, kc: .95, well: 1, e0: 3.9 },
      { name: 'Block 3', crop: 'Sudan grass fodder', t: 2.8, kc: 1.0, well: 0, e0: 1.8 }
    ];
    const mins = mm => { const m = Math.round(mm * 10); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; }; // drip runs at 6 mm/hour
    const m3 = mm => Math.round(mm * 10).toLocaleString('en-US'); // 1 mm over 1 ha = 10 m³
    const noise = (i, k) => .05 * Math.sin(i * 2.3 + k * 1.7) + .03 * Math.sin(i * .9 + k);
    const status = (e, t) => (e > t ? 'bad' : e > .9 * t ? 'warn' : 'good');

    const heat = [];
    for (let i = 0, a = null; i < D; i++) {
      const on = hw(i) > 1;
      if (on && a === null) a = i;
      if ((!on || i === D - 1) && a !== null) { heat.push([a, i - 1]); a = null; }
    }

    const alerts = [];
    const silent = [];
    alerts.push({ d: JUMP, type: 'water', b: 1, text: `${wells[1].name} jumped from 3.2 to 4.4 dS/m. From tomorrow, Block 2 gets a 1:1 blend with Well 1 water.` });
    for (const [a, b] of heat) {
      let peak = 0;
      for (let j = a; j <= b; j++) peak = Math.max(peak, hw(j) / base(j));
      alerts.push({ d: a - 1, type: 'heat', b: null, text: `Heat wave from tomorrow: crops will need up to ${Math.round(peak * 100)}% more water. Tonight's watering raised on all blocks.` });
    }

    blocks.forEach((bl, k) => {
      let avg = 0;
      for (let i = 0; i < D; i++) avg += bl.kc * et0(i);
      avg /= D;
      const fixedI = 1.4 * avg;
      bl.sim = {};
      for (const mode of ['smart', 'fixed']) {
        let e = bl.e0;
        let w = 0;
        let over = 0;
        let prev = e;
        let watching = false;
        let flushing = false;
        let wasOver = false;
        const s = [];
        for (let i = 0; i < D; i++) {
          const etc = bl.kc * et0(i);
          let ecw = wells[bl.well].ec(i);
          if (mode === 'smart' && bl.well === 1 && i > JUMP) ecw = (wells[0].ec(i) + ecw) / 2;
          const read = e; // this evening's sensor reading, before tonight's irrigation
          let I;
          let flush = false;
          if (mode === 'fixed') {
            I = fixedI;
          } else {
            let lf = minLf(.82 * bl.t / ecw) ?? .6;
            if (read > .95 * bl.t) { lf = Math.min(.65, lf + .12); flush = true; }
            I = etc / (1 - lf);
          }
          const lfa = I > etc ? (I - etc) / I : 0;
          let x = factor(lfa);
          if (I < etc) x += 4 * (etc - I) / etc;
          e += (x * ecw - e) * .045;
          w += I;
          if (read > bl.t) over++;
          s.push({ e: read + noise(i, k), I, w, over });

          if (mode === 'smart') {
            if (flush && !flushing) {
              alerts.push({ d: i, type: 'flush', b: k, text: `${bl.name}: salt at ${read.toFixed(1)} dS/m, near the ${bl.t.toFixed(1)} limit. Tonight's ${mins(I)} includes a flush.` });
            } else if (!flush && !watching && read >= .9 * bl.t && read > prev) {
              watching = true;
              alerts.push({ d: i, type: 'watch', b: k, text: `${bl.name}: salt at ${read.toFixed(1)} dS/m and rising. Limit ${bl.t.toFixed(1)}. No change yet.` });
            }
            if (watching && read < .85 * bl.t) watching = false;
            flushing = flush;
          } else {
            const isOver = read > bl.t;
            if (isOver && !wasOver) silent.push({ d: i, type: 'silent', b: k, text: `${bl.name}: root-zone salt passed the ${bl.t.toFixed(1)} limit. Nobody was told.` });
            if (!isOver && wasOver) silent.push({ d: i, type: 'silent', b: k, text: `${bl.name}: salt dropped back under the limit, after ${s.filter(p => p.e > bl.t).length} days of stress so far.` });
            wasOver = isOver;
          }
          prev = read;
        }
        bl.sim[mode] = s;
      }
    });

    const farm = (mode, i) => blocks.reduce((a, bl) => a + bl.sim[mode][i].w, 0);
    const overDays = (mode, i) => blocks.reduce((a, bl) => a + bl.sim[mode][i].over, 0);
    for (const d of [27, 55, 83, 111]) {
      const pct = Math.round((1 - farm('smart', d) / farm('fixed', d)) * 100);
      const bad = blocks.filter(bl => bl.sim.smart[d].e > bl.t).length;
      alerts.push({ d, type: 'report', b: null, text: `Week ${(d + 1) / 7} report: ${bad ? `${bad} block over its limit` : 'all blocks within their salt limits'}. Water use ${pct}% below a fixed schedule.` });
    }
    alerts.sort((a, b) => a.d - b.d);

    const typeName = { watch: 'Watch', flush: 'Flush', water: 'Water quality', heat: 'Heat wave', report: 'Report', silent: 'Unnoticed' };
    let view = 'smart';
    let sel = 1;
    let cur = 92;
    let playing = false;
    let raf = 0;
    let last = 0;

    const blkEls = [...document.querySelectorAll('#map .blk')];
    const svg = $('chart');
    const slider = $('day');
    const playBtn = $('play');

    const drawChart = () => {
      const W = svg.clientWidth || 600;
      const H = 260;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const bl = blocks[sel];
      const S = bl.sim.smart;
      const F = bl.sim.fixed;
      const m = { l: 34, r: 12, t: 26, b: 26 };
      let hi = bl.t * 1.5;
      for (const p of S) hi = Math.max(hi, p.e);
      for (const p of F) hi = Math.max(hi, p.e);
      const ymax = Math.ceil(hi + .3);
      const step = ymax > 8 ? 2 : 1;
      const iw = W - m.l - m.r;
      const ih = H - m.t - m.b;
      const x = i => m.l + iw * i / (D - 1);
      const y = v => m.t + ih * (1 - v / ymax);
      let o = '';
      for (const [a, b] of heat) {
        o += `<rect class="c-heat" x="${x(a - .5)}" y="${m.t}" width="${x(b + .5) - x(a - .5)}" height="${ih}"/>`;
        o += `<text class="c-heat-l" x="${(x(a) + x(b)) / 2}" y="${m.t - 9}" text-anchor="middle">${W < 520 ? 'Heat' : 'Heat wave'}</text>`;
      }
      for (let v = 0; v <= ymax; v += step) {
        o += `<line class="c-grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
      }
      for (const [i, lab] of months) o += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${lab}</text>`;
      o += `<line class="c-limit" x1="${m.l}" x2="${W - m.r}" y1="${y(bl.t)}" y2="${y(bl.t)}"/>`;
      o += `<text class="c-limit-l" x="${m.l + 6}" y="${y(bl.t) - 6}">Limit ${bl.t.toFixed(1)}</text>`;
      o += `<clipPath id="c-clip"><rect x="0" y="0" width="${W}" height="${y(bl.t)}"/></clipPath>`;
      const path = arr => arr.slice(0, cur + 1).map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.e).toFixed(1)}`).join('');
      const pf = path(F);
      const ps = path(S);
      o += `<g opacity="${view === 'fixed' ? 1 : .75}"><path class="c-fixed" d="${pf}"/><path class="c-over" d="${pf}" clip-path="url(#c-clip)"/></g>`;
      o += `<g opacity="${view === 'smart' ? 1 : .6}"><path class="c-smart" d="${ps}"/><path class="c-over" d="${ps}" clip-path="url(#c-clip)"/></g>`;
      for (const a of alerts) {
        if (a.b !== sel || a.d > cur) continue;
        o += `<circle class="t-${a.type}" cx="${x(a.d)}" cy="${y(S[a.d].e)}" r="5.5" style="fill:var(--c);stroke:var(--bg);stroke-width:2"/>`;
      }
      const cx = x(cur);
      o += `<line class="c-cur" x1="${cx}" x2="${cx}" y1="${m.t}" y2="${H - m.b}"/>`;
      const sv = S[cur].e;
      const fv = F[cur].e;
      let ys = y(sv);
      let yf = y(fv);
      if (Math.abs(ys - yf) < 18) {
        const mid = (ys + yf) / 2;
        const up = ys < yf || (ys === yf);
        ys = mid + (up ? -9 : 9);
        yf = mid + (up ? 9 : -9);
      }
      const right = cx < W - 150;
      const lx = right ? cx + 10 : cx - 10;
      const anchor = right ? 'start' : 'end';
      o += `<circle cx="${cx}" cy="${y(fv)}" r="4.5" style="fill:var(--${fv > bl.t ? 'bad' : 'muted'})"/>`;
      o += `<circle cx="${cx}" cy="${y(sv)}" r="5" style="fill:var(--accent)"/>`;
      o += `<text class="c-tag ${fv > bl.t ? 'o' : 'f'}" x="${lx}" y="${yf + 4}" text-anchor="${anchor}">Fixed ${fv.toFixed(1)}</text>`;
      o += `<text class="c-tag s" x="${lx}" y="${ys + 4}" text-anchor="${anchor}">MilhSense ${sv.toFixed(1)}</text>`;
      svg.innerHTML = o;
      svg.setAttribute('aria-label', `${bl.name} root-zone salt on ${dayLabel(cur)}: MilhSense ${sv.toFixed(1)}, fixed schedule ${fv.toFixed(1)} dS/m. Limit ${bl.t.toFixed(1)}.`);
    };

    const renderFeed = () => {
      const list = (view === 'smart' ? alerts : silent).filter(a => a.d <= cur).slice(-6).reverse();
      $('feed-h').textContent = view === 'smart' ? 'Alerts sent' : 'What happened, unnoticed';
      if (!list.length) {
        $('feed').innerHTML = `<li class="empty">${view === 'smart' ? 'No alerts yet this season.' : 'No alerts on a fixed schedule. Salt problems surface later, as scorched leaves.'}</li>`;
        return;
      }
      $('feed').innerHTML = list.map(a => `<li class="${a.d === cur ? 'new' : ''}"><button type="button" data-d="${a.d}" data-b="${a.b ?? ''}">
        <span class="f-top"><span class="f-type t-${a.type}">${typeName[a.type]}</span><span>${dayLabel(a.d)}</span></span>
        <span class="f-text">${a.text}</span></button></li>`).join('');
    };

    const render = () => {
      const bl = blocks[sel];
      const other = view === 'smart' ? 'fixed' : 'smart';
      const p = bl.sim[view][cur];
      const q = bl.sim[other][cur];
      slider.value = cur;
      $('day-date').textContent = dayLabel(cur);
      $('day-n').textContent = `Day ${cur + 1} of ${D}`;

      blocks.forEach((b, k) => {
        const v = b.sim[view][cur].e;
        const st = status(v, b.t);
        blkEls[k].style.setProperty('--sc', `var(--${st})`);
        blkEls[k].classList.toggle('sel', k === sel);
        blkEls[k].setAttribute('aria-pressed', String(k === sel));
        blkEls[k].setAttribute('aria-label', `${b.name}, ${b.crop}: ${v.toFixed(1)} dS/m, ${st === 'bad' ? 'over limit' : st === 'warn' ? 'near limit' : 'safe'}`);
        $(`mv-${k}`).textContent = `${v.toFixed(1)} dS/m`;
      });
      $('blend').style.opacity = view === 'smart' && cur > JUMP ? '1' : '0';

      const st = status(p.e, bl.t);
      $('k-salt').innerHTML = `${p.e.toFixed(1)} <small>dS/m</small>`;
      $('k-salt').style.color = st === 'good' ? '' : `var(--${st})`;
      $('k-salt-d').textContent = `Limit ${bl.t.toFixed(1)}. ${view === 'smart' ? 'Fixed' : 'MilhSense'}: ${q.e.toFixed(1)}`;
      $('k-tonight').textContent = mins(p.I);
      $('k-tonight-d').textContent = `${p.I.toFixed(1)} mm, about ${m3(p.I)} m³/ha`;
      $('k-over').innerHTML = `${p.over} <small>days</small>`;
      const kd = $('k-over-d');
      kd.textContent = `${view === 'smart' ? 'Fixed' : 'MilhSense'}: ${q.over} days`;
      kd.className = `d ${view === 'smart' ? (q.over > p.over ? 'bad' : '') : (q.over < p.over ? 'good' : '')}`;
      const ws = bl.sim.smart[cur].w;
      const wf = bl.sim.fixed[cur].w;
      const wmax = Math.max(bl.sim.smart[D - 1].w, bl.sim.fixed[D - 1].w);
      $('wb-s').style.width = `${ws / wmax * 100}%`;
      $('wb-f').style.width = `${wf / wmax * 100}%`;
      $('wb-s-v').textContent = `${m3(ws)} m³/ha`;
      $('wb-f-v').textContent = `${m3(wf)} m³/ha`;
      $('chart-title').textContent = `${bl.name} · ${bl.crop.toLowerCase()} · root-zone salt, dS/m`;

      const pct = Math.round((1 - farm('smart', cur) / farm('fixed', cur)) * 100);
      $('summary').innerHTML = `Whole farm so far: MilhSense pumped <b>${Math.abs(pct)}% ${pct >= 0 ? 'less' : 'more'} water</b> than the fixed schedule, with <b>${overDays('smart', cur)}</b> block-days over the salt limit against <b>${overDays('fixed', cur)}</b>.`;

      drawChart();
      renderFeed();
    };

    const tick = ts => {
      if (!playing) return;
      if (!last) last = ts;
      if (ts - last >= 70) {
        last = ts;
        cur = Math.min(D - 1, cur + 1);
        render();
        if (cur >= D - 1) { setPlaying(false); return; }
      }
      raf = requestAnimationFrame(tick);
    };
    const setPlaying = on => {
      playing = on;
      playBtn.classList.toggle('on', on);
      playBtn.setAttribute('aria-label', on ? 'Pause season' : 'Play season');
      cancelAnimationFrame(raf);
      if (on) {
        if (cur >= D - 1) { cur = 0; render(); }
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    playBtn.addEventListener('click', () => setPlaying(!playing));
    slider.addEventListener('input', () => { setPlaying(false); cur = +slider.value; render(); });
    const setView = v => {
      view = v;
      $('v-smart').setAttribute('aria-pressed', String(v === 'smart'));
      $('v-fixed').setAttribute('aria-pressed', String(v === 'fixed'));
      render();
    };
    $('v-smart').addEventListener('click', () => setView('smart'));
    $('v-fixed').addEventListener('click', () => setView('fixed'));
    blkEls.forEach((g, k) => {
      g.addEventListener('click', () => { sel = k; render(); });
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = k; render(); }
      });
    });
    $('feed').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      setPlaying(false);
      cur = +b.dataset.d;
      if (b.dataset.b !== '') sel = +b.dataset.b;
      render();
    });
    const chartObserver = new ResizeObserver(() => drawChart());
    chartObserver.observe(svg);
    render();
  };

  /* ---------- Alert preview ---------- */
  const alertsPreview = () => {
    const types = [
      { id: 'watch', c: 'var(--warn)', desc: '<b>Watch</b>: salt is rising toward the crop’s limit. Nothing changes yet; the next readings decide.' },
      { id: 'flush', c: 'var(--bad)', desc: '<b>Flush</b>: salt has reached the limit. Tonight’s plan adds a measured amount of extra water to wash it below the roots.' },
      { id: 'water', c: 'var(--accent)', desc: '<b>Water quality</b>: a well has turned saltier. MilhSense suggests blending, switching source, or protecting sensitive crops first.' },
      { id: 'heat', c: '#e08a1e', desc: '<b>Heat wave</b>: the forecast shows crops will need more water. Plans are raised automatically, before the heat arrives.' }
    ];
    const langs = [
      { id: 'en', name: 'English', dir: 'ltr' },
      { id: 'ar', name: 'العربية', dir: 'rtl' },
      { id: 'ur', name: 'اردو', dir: 'rtl' }
    ];
    const msg = {
      en: {
        names: { watch: 'Watch', flush: 'Flush', water: 'Water quality', heat: 'Heat wave' },
        quick: ['OK', 'Call adviser'],
        watch: ['Block 1 · Date palms', 'Root-zone salt is 3.6 dS/m and rising, up 0.5 this week. Limit: 4.0.', 'No change needed yet. We will check again tomorrow.'],
        flush: ['Block 1 · Date palms', 'Root-zone salt has reached 3.9 dS/m. Limit: 4.0.', 'Tonight 21:00: irrigate 1 h 50 min. This includes extra water to wash salt below the roots.'],
        water: ['Well 2', 'Water salinity jumped to 4.4 dS/m (was 3.2).', 'From tonight, Block 2 gets a 1:1 blend with Well 1 water.'],
        heat: ['All blocks', 'A heat wave is expected from tomorrow. Crops will need about 25% more water.', 'Tonight’s watering has been raised automatically. No action needed.']
      },
      ar: {
        names: { watch: 'مراقبة', flush: 'غسل الأملاح', water: 'جودة المياه', heat: 'موجة حر' },
        quick: ['حسنًا', 'اتصل بالمستشار'],
        watch: ['القطعة 1 · نخيل التمر', 'ملوحة منطقة الجذور 3.6 dS/m وهي في ارتفاع، بزيادة 0.5 هذا الأسبوع. الحد: 4.0.', 'لا حاجة لأي تغيير الآن. سنعيد الفحص غدًا.'],
        flush: ['القطعة 1 · نخيل التمر', 'وصلت ملوحة منطقة الجذور إلى 3.9 dS/m. الحد: 4.0.', 'الليلة الساعة 9:00 مساءً: اسقِ لمدة ساعة و50 دقيقة، وتشمل كمية إضافية من الماء لغسل الأملاح إلى ما تحت الجذور.'],
        water: ['البئر 2', 'ارتفعت ملوحة الماء إلى 4.4 dS/m (كانت 3.2).', 'ابتداءً من الليلة، تُسقى القطعة 2 بخليط متساوٍ من ماء البئر 2 وماء البئر 1.'],
        heat: ['جميع القطع', 'يُتوقع حدوث موجة حر ابتداءً من الغد، وستحتاج المحاصيل إلى ماء أكثر بنحو 25%.', 'تمت زيادة كمية ري الليلة تلقائيًا. لا يلزم أي إجراء.']
      },
      ur: {
        names: { watch: 'نگرانی', flush: 'نمک کی دھلائی', water: 'پانی کا معیار', heat: 'گرمی کی لہر' },
        quick: ['ٹھیک ہے', 'مشیر کو کال کریں'],
        watch: ['بلاک 1 · کھجور', 'جڑوں والے حصے میں نمک 3.6 dS/m ہے اور بڑھ رہا ہے، اس ہفتے 0.5 کا اضافہ۔ حد: 4.0۔', 'ابھی کچھ بدلنے کی ضرورت نہیں۔ کل دوبارہ جانچ ہوگی۔'],
        flush: ['بلاک 1 · کھجور', 'جڑوں والے حصے میں نمک 3.9 dS/m تک پہنچ گیا ہے۔ حد: 4.0۔', 'آج رات 9 بجے: 1 گھنٹہ 50 منٹ پانی دیں۔ اس میں اضافی پانی شامل ہے تاکہ نمک جڑوں سے نیچے چلا جائے۔'],
        water: ['کنواں 2', 'پانی میں نمک بڑھ کر 4.4 dS/m ہو گیا ہے (پہلے 3.2 تھا)۔', 'آج رات سے بلاک 2 کو کنویں 1 کے پانی کے ساتھ آدھا آدھا ملا کر پانی دیا جائے گا۔'],
        heat: ['تمام بلاک', 'کل سے گرمی کی لہر متوقع ہے۔ فصلوں کو تقریباً 25٪ زیادہ پانی چاہیے ہوگا۔', 'آج رات کا پانی خود بخود بڑھا دیا گیا ہے۔ کسی کارروائی کی ضرورت نہیں۔']
      }
    };
    let type = 'flush';
    let lang = 'en';

    $('a-type').innerHTML = types.map(t => `<input type="radio" name="a-type" id="at-${t.id}" value="${t.id}"${t.id === type ? ' checked' : ''}><label for="at-${t.id}">${msg.en.names[t.id]}</label>`).join('');
    $('a-lang').innerHTML = langs.map(l => `<input type="radio" name="a-lang" id="al-${l.id}" value="${l.id}"${l.id === lang ? ' checked' : ''}><label for="al-${l.id}" lang="${l.id}">${l.name}</label>`).join('');

    const render = () => {
      const t = types.find(x => x.id === type);
      const L = langs.find(x => x.id === lang);
      const m = msg[lang];
      const [title, text, act] = m[type];
      const bubble = $('bubble');
      bubble.setAttribute('dir', L.dir);
      bubble.setAttribute('lang', lang);
      bubble.style.setProperty('--c', t.c);
      $('b-tag').textContent = m.names[type];
      // keep numbers with Latin units in one left-to-right run inside Arabic and Urdu text
      const iso = str => (L.dir === 'rtl' ? str.replace(/(\d+(?:[.:]\d+)?(?: dS\/m)?)/g, '<bdi dir="ltr">$1</bdi>') : str);
      $('b-title').innerHTML = iso(title);
      $('b-text').innerHTML = iso(text);
      $('b-act').innerHTML = iso(act);
      const quick = $('quick');
      quick.setAttribute('dir', L.dir);
      quick.setAttribute('lang', lang);
      quick.innerHTML = m.quick.map(q => `<span>${q}</span>`).join('');
      $('a-desc').innerHTML = t.desc;
      bubble.classList.remove('in');
      void bubble.offsetWidth;
      bubble.classList.add('in');
    };
    $('a-type').addEventListener('change', e => { type = e.target.value; render(); });
    $('a-lang').addEventListener('change', e => { lang = e.target.value; render(); });
    render();
  };

  /* ---------- Salt and water calculator ---------- */
  const calc = () => {
    // t = root-zone salinity (ECe, dS/m) where yield starts to drop; b = % yield lost per extra dS/m (FAO 29)
    const crops = [
      { id: 'date', name: 'Date palm', t: 4.0, b: 3.6 },
      { id: 'sudan', name: 'Sudan grass', t: 2.8, b: 4.3 },
      { id: 'barley', name: 'Forage barley', t: 6.0, b: 7.1 },
      { id: 'tomato', name: 'Tomato', t: 2.5, b: 9.9 },
      { id: 'cucumber', name: 'Cucumber', t: 2.5, b: 13.0 }
    ];
    const chips = $('crops');
    const ecw = $('ecw');
    const lf = $('lf');
    const apply = $('apply');
    let crop = crops[0];
    let recLf = null;

    chips.innerHTML = crops.map((c, i) =>
      `<input type="radio" name="crop" id="crop-${c.id}" value="${c.id}"${i === 0 ? ' checked' : ''}><label for="crop-${c.id}">${c.name}</label>`
    ).join('');

    const fmt = n => n.toFixed(1);
    const update = () => {
      const w = parseFloat(ecw.value);
      const l = parseInt(lf.value, 10) / 100;
      const ece = factor(l) * w;
      const yieldPct = Math.max(0, Math.min(100, 100 - crop.b * (ece - crop.t)));
      const water = 100 / (1 - l);

      $('ecw-out').textContent = `${fmt(w)} dS/m`;
      $('lf-out').textContent = `${Math.round(l * 100)}%`;
      $('r-ece').innerHTML = `${fmt(ece)} <small>dS/m</small>`;
      $('r-yield').textContent = `${Math.round(yieldPct)}%`;
      $('r-water').innerHTML = `${Math.round(water)}% <small>of crop need</small>`;

      const max = 20;
      const fill = $('g-fill');
      fill.style.width = `${Math.min(100, ece / max * 100)}%`;
      $('g-mark').style.left = `${crop.t / max * 100}%`;
      $('g-mark-l').textContent = `${crop.name} limit ${fmt(crop.t)}`;

      const r = minLf(crop.t / w, .05, .70, .01);
      recLf = r === null ? null : Math.round(r * 100);

      const status = $('status');
      let color;
      let text;
      if (ece <= crop.t * 0.85) {
        color = 'var(--good)';
        text = 'Safe: salt is being flushed below the roots.';
      } else if (ece <= crop.t) {
        color = 'var(--warn)';
        text = `Watch: root zone is close to the ${crop.name.toLowerCase()} limit.`;
      } else {
        color = 'var(--bad)';
        text = `Losing yield: there is more salt in the roots than ${crop.name.toLowerCase()} tolerates.`;
      }
      if (recLf !== null && Math.round(l * 100) > recLf + 5) {
        const extra = Math.round((water / (100 / (1 - recLf / 100)) - 1) * 100);
        text += ` You are also pumping ${extra}% more water than the sensor-guided amount.`;
      }
      fill.style.background = color;
      status.style.setProperty('--sc', color);
      status.textContent = text;

      const rec = $('rec');
      if (recLf === null) {
        rec.innerHTML = `<b>Too salty for ${crop.name.toLowerCase()}.</b> Even 70% extra water cannot keep the roots under ${fmt(crop.t)} dS/m. Blend with fresher water or choose a more tolerant crop.`;
        apply.disabled = true;
      } else {
        const recWater = Math.round(100 / (1 - recLf / 100));
        rec.innerHTML = `<b>Sensor-guided: ${recLf}% extra water.</b> Keeps the root zone at or under ${fmt(crop.t)} dS/m for full yield, using ${recWater}% of crop need.`;
        apply.disabled = Math.round(l * 100) === recLf;
      }
    };

    chips.addEventListener('change', e => {
      crop = crops.find(c => c.id === e.target.value) || crops[0];
      update();
    });
    ecw.addEventListener('input', update);
    lf.addEventListener('input', update);
    apply.addEventListener('click', () => { if (recLf !== null) { lf.value = recLf; update(); } });
    update();
  };

  /* ---------- Pilot sign-up (demo: sends nothing) ---------- */
  const form = () => {
    const f = $('join-form');
    const done = $('done');
    const rules = {
      'f-name': el => el.value.trim() ? '' : 'Please enter your name.',
      'f-area': el => el.value ? '' : 'Please choose an area.',
      'f-crop': el => el.value ? '' : 'Please choose a crop.',
      'f-contact': el => {
        const v = el.value.trim();
        if (!v) return 'Please enter a phone number or email.';
        return /^\S+@\S+\.\S+$/.test(v) || /^\+?[\d\s-]{7,}$/.test(v) ? '' : 'Enter a valid phone number or email.';
      },
      'f-ok': el => el.checked ? '' : 'Please agree so we can contact you.'
    };
    let tried = false;
    const check = id => {
      const el = $(id);
      const msg = rules[id](el);
      $(`${id}-e`).textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) el.setAttribute('aria-describedby', `${id}-e`);
      else el.removeAttribute('aria-describedby');
      return !msg;
    };
    Object.keys(rules).forEach(id => {
      $(id).addEventListener(id === 'f-ok' || id.startsWith('f-a') || id === 'f-crop' ? 'change' : 'input', () => { if (tried) check(id); });
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      tried = true;
      const bad = Object.keys(rules).filter(id => !check(id));
      if (bad.length) { $(bad[0]).focus(); return; }
      $('done-t').textContent = `Thank you, ${$('f-name').value.trim()}.`;
      f.hidden = true;
      done.hidden = false;
      done.focus();
    });
    $('again').addEventListener('click', () => {
      f.reset();
      tried = false;
      Object.keys(rules).forEach(id => { $(`${id}-e`).textContent = ''; $(id).removeAttribute('aria-invalid'); });
      done.hidden = true;
      f.hidden = false;
      $('f-name').focus();
    });
  };

  for (const init of [nav, hero, demo, alertsPreview, calc, form]) {
    try { init(); } catch (err) { console.error(err); }
  }
}
