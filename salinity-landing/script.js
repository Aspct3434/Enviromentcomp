{
  // Crop salt tolerance: t = root-zone salinity (ECe, dS/m) where yield starts to drop,
  // b = % yield lost per extra dS/m. Values from FAO Irrigation and Drainage Paper 29.
  const crops = [
    { id: 'date', name: 'Date palm', t: 4.0, b: 3.6 },
    { id: 'barley', name: 'Forage barley', t: 6.0, b: 7.1 },
    { id: 'tomato', name: 'Tomato', t: 2.5, b: 9.9 },
    { id: 'cucumber', name: 'Cucumber', t: 2.5, b: 13.0 },
    { id: 'alfalfa', name: 'Alfalfa', t: 2.0, b: 7.3 }
  ];

  // FAO 29 concentration factor: average root-zone ECe = X × irrigation water EC,
  // for a given leaching fraction (share of applied water that drains below the roots).
  const lfTable = [[.05, 3.2], [.10, 2.1], [.15, 1.6], [.20, 1.3], [.25, 1.2], [.30, 1.0], [.40, .9], [.50, .8], [.60, .7], [.70, .6]];

  const factor = lf => {
    if (lf <= lfTable[0][0]) return lfTable[0][1];
    for (let i = 1; i < lfTable.length; i++) {
      const [x1, y1] = lfTable[i];
      const [x0, y0] = lfTable[i - 1];
      if (lf <= x1) return y0 + (y1 - y0) * (lf - x0) / (x1 - x0);
    }
    return lfTable[lfTable.length - 1][1];
  };

  const $ = id => document.getElementById(id);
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

  function update() {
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

    // smallest leaching fraction that keeps the root zone at or under the crop limit
    recLf = null;
    for (let p = 5; p <= 70; p++) {
      if (factor(p / 100) * w <= crop.t + 1e-9) { recLf = p; break; }
    }

    const status = $('status');
    let color, text;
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
  }

  chips.addEventListener('change', e => {
    crop = crops.find(c => c.id === e.target.value) || crops[0];
    update();
  });
  ecw.addEventListener('input', update);
  lf.addEventListener('input', update);
  apply.addEventListener('click', () => {
    if (recLf !== null) { lf.value = recLf; update(); }
  });
  update();

  // Pilot sign-up: demo only. Connect this to your team's form service or email to collect entries.
  const form = $('join-form');
  const msg = $('form-msg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const missing = [...form.elements].filter(el => el.required && !el.value.trim());
    if (missing.length) {
      msg.className = 'form-msg err';
      msg.textContent = 'Please fill in every field.';
      missing[0].focus();
      return;
    }
    msg.className = 'form-msg ok';
    msg.textContent = `Thank you, ${$('f-name').value.trim()}. We will be in touch about the pilot. (Demo form: nothing has been sent.)`;
    form.reset();
  });
}
