/* ===== 360° virtual tour (no libraries) =====
   Paints an illustrated equirectangular panorama for each scene and lets
   the visitor look around by dragging. If assets/<scene>.jpg exists (a real
   360° photo) it is used instead of the illustration. */
(function () {
  const view = document.getElementById('pano');
  if (!view) return;
  const vctx = view.getContext('2d');
  const SW = 2048, SH = 1024, HZ = SH / 2;      // source size and horizon line
  const RW = 720, RH = 405;                      // internal render size
  const out = document.createElement('canvas'); out.width = RW; out.height = RH;
  const octx = out.getContext('2d'), img = octx.createImageData(RW, RH);
  const rad = Math.PI / 180;

  /* ---------- painters ---------- */
  function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function palm(g, x, base, h, lean) {
    g.strokeStyle = '#5b4328'; g.lineWidth = h * 0.07; g.lineCap = 'round';
    const tx = x + lean, ty = base - h;
    g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + lean * 0.2, base - h * 0.55, tx, ty); g.stroke();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, len = h * 0.55;
      g.strokeStyle = i % 2 ? '#1f7a3a' : '#2e9a4c'; g.lineWidth = h * 0.045;
      g.beginPath(); g.moveTo(tx, ty);
      g.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty - Math.abs(Math.sin(a)) * len * 0.5 - 6, tx + Math.cos(a) * len, ty + Math.sin(a) * len * 0.35 + len * 0.25);
      g.stroke();
    }
    g.fillStyle = '#6b4a22'; g.beginPath(); g.arc(tx, ty + 4, h * 0.035, 0, 7); g.fill();
  }

  function villa(g, x, y, w, h) {
    g.fillStyle = '#f4efe3'; g.fillRect(x, y - h, w, h);
    g.fillStyle = '#c9a36a'; g.beginPath(); g.moveTo(x - 14, y - h); g.lineTo(x + w / 2, y - h - h * 0.45); g.lineTo(x + w + 14, y - h); g.fill();
    g.fillStyle = '#7fc4d6'; g.fillRect(x + w * 0.12, y - h * 0.7, w * 0.3, h * 0.38); g.fillRect(x + w * 0.58, y - h * 0.7, w * 0.3, h * 0.38);
    g.fillStyle = '#6b4a22'; g.fillRect(x + w * 0.44, y - h * 0.45, w * 0.12, h * 0.45);
  }

  function paint(scene) {
    const c = document.createElement('canvas'); c.width = SW; c.height = SH;
    const g = c.getContext('2d'), R = rnd(scene === 'beach' ? 7 : scene === 'pool' ? 19 : 33);
    const sunset = scene === 'sunset';

    // sky
    let sky = g.createLinearGradient(0, 0, 0, HZ);
    if (sunset) { sky.addColorStop(0, '#16224a'); sky.addColorStop(.45, '#7b3f6e'); sky.addColorStop(.8, '#f0714d'); sky.addColorStop(1, '#ffc783'); }
    else        { sky.addColorStop(0, '#1a6fa8'); sky.addColorStop(.6, '#6cc0e3'); sky.addColorStop(1, '#d6f1f5'); }
    g.fillStyle = sky; g.fillRect(0, 0, SW, HZ + 2);

    // sun + glow
    const sx = sunset ? 1500 : 600, sy = sunset ? HZ - 34 : 170;
    const glow = g.createRadialGradient(sx, sy, 8, sx, sy, sunset ? 330 : 240);
    glow.addColorStop(0, sunset ? 'rgba(255,240,190,.95)' : 'rgba(255,255,235,.95)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(sx, sy, sunset ? 330 : 240, 0, 7); g.fill();
    g.fillStyle = sunset ? '#fff1b8' : '#fffbe6'; g.beginPath(); g.arc(sx, sy, sunset ? 44 : 34, 0, 7); g.fill();

    // clouds
    for (let i = 0; i < 26; i++) {
      const x = R() * SW, y = 60 + R() * (HZ - 220), s = 40 + R() * 90;
      g.fillStyle = sunset ? 'rgba(255,190,150,.35)' : 'rgba(255,255,255,.7)';
      for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * s * 0.5, y + (k % 2) * 8, s * 0.6, s * 0.22, 0, 0, 7); g.fill(); }
    }

    // sea
    let sea = g.createLinearGradient(0, HZ, 0, HZ + 150);
    if (sunset) { sea.addColorStop(0, '#d9784f'); sea.addColorStop(.4, '#8a4c70'); sea.addColorStop(1, '#233a64'); }
    else        { sea.addColorStop(0, '#7fd0d8'); sea.addColorStop(.5, '#1f9db0'); sea.addColorStop(1, '#0f6f86'); }
    g.fillStyle = sea; g.fillRect(0, HZ, SW, 150);
    g.strokeStyle = sunset ? 'rgba(255,225,170,.35)' : 'rgba(255,255,255,.4)'; g.lineWidth = 2;
    for (let i = 0; i < 160; i++) { const x = R() * SW, y = HZ + 6 + R() * 140, l = 20 + R() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
    if (sunset) { const sg = g.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,200,120,0)'); sg.addColorStop(.5, 'rgba(255,220,150,.6)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sg; g.fillRect(sx - 60, HZ, 120, 150); }

    // surf line + sand
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, HZ + 146, SW, 8);
    let sand = g.createLinearGradient(0, HZ + 150, 0, SH);
    if (sunset) { sand.addColorStop(0, '#b98a6a'); sand.addColorStop(1, '#5d4033'); } else { sand.addColorStop(0, '#f1dfb8'); sand.addColorStop(1, '#c9a972'); }
    g.fillStyle = sand; g.fillRect(0, HZ + 154, SW, SH - HZ - 154);

    // resort buildings along the back (opposite the sun)
    const bx = sunset ? 300 : 1400;
    for (let i = 0; i < 7; i++) villa(g, bx + i * 120 + (i % 2) * 10, HZ + 30, 92, 64 + (i % 3) * 8);

    // pool deck (pool scene)
    if (scene === 'pool') {
      g.fillStyle = '#e8e0cf'; g.fillRect(0, HZ + 154, SW, SH - HZ - 154);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 64; i++) { g.strokeStyle = 'rgba(0,0,0,.06)'; g.strokeRect(i * 32, HZ + 154 + r * 90, 32, 90); }
      const pg = g.createLinearGradient(0, HZ + 190, 0, HZ + 400); pg.addColorStop(0, '#3fd0e0'); pg.addColorStop(1, '#0f8fb0');
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(300, HZ + 180, 1000, 250, 70); g.fill();
      g.fillStyle = pg; g.beginPath(); g.roundRect(318, HZ + 196, 964, 218, 58); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3;
      for (let i = 0; i < 40; i++) { const x = 340 + R() * 900, y = HZ + 215 + R() * 170; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); }
      for (let i = 0; i < 6; i++) { const x = 1450 + i * 90; g.fillStyle = '#fff'; g.fillRect(x, HZ + 230, 62, 20); g.fillStyle = '#d4b27b'; g.fillRect(x, HZ + 224, 62, 6); }
      for (let i = 0; i < 4; i++) { const x = 120 + i * 60; g.fillStyle = '#d4584a'; g.beginPath(); g.moveTo(x, HZ + 210); g.lineTo(x + 70, HZ + 210); g.lineTo(x + 35, HZ + 160); g.fill(); g.fillStyle = '#6b4a22'; g.fillRect(x + 33, HZ + 210, 4, 50); }
    }

    // sunset deck (wood floor + lanterns)
    if (sunset) {
      g.fillStyle = '#5b3f2a'; g.fillRect(0, HZ + 154, SW, SH - HZ - 154);
      for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(i * 24, HZ + 154); g.lineTo(i * 24 - (i * 24 - SW / 2) * .6, SH); g.stroke(); }
      for (let i = 0; i < 18; i++) { const x = i * 118 + 40, y = HZ + 120 + (i % 3) * 18; g.fillStyle = 'rgba(255,200,110,.25)'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
      g.fillStyle = '#3a2718'; g.fillRect(1300, HZ + 175, 280, 14);
      for (let i = 0; i < 4; i++) { g.fillRect(1318 + i * 80, HZ + 189, 8, 55); }
    }

    // palms
    const palms = scene === 'pool' ? [100, 260, 1000, 1700, 1930] : [180, 380, 900, 1180, 1750, 1960];
    palms.forEach((x, i) => palm(g, x, HZ + 150 + (i % 2) * 14, 150 + (i % 3) * 26, (i % 2 ? 1 : -1) * 34));

    // soft vignette near the bottom
    const vg = g.createLinearGradient(0, SH - 140, 0, SH); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = vg; g.fillRect(0, SH - 140, SW, 140);
    return c;
  }

  /* ---------- viewer ---------- */
  let srcData = null, yaw = 0, pitch = 0, fov = 100, dirty = true, auto = true, dragging = false, lx = 0, ly = 0, target = null;

  function setSource(canvasOrImg) {
    const c = document.createElement('canvas'); c.width = SW; c.height = SH;
    const x = c.getContext('2d'); x.drawImage(canvasOrImg, 0, 0, SW, SH);
    srcData = x.getImageData(0, 0, SW, SH).data; dirty = true;
  }

  function loadScene(name) {
    setSource(paint(name));                         // instant illustrated version
    const photo = new Image();                      // real photo overrides it, if you added one
    photo.onload = () => setSource(photo);
    photo.src = 'assets/' + name + '.jpg';
  }

  function render() {
    if (!srcData) return;
    const th = Math.tan(fov * rad / 2), asp = RW / RH, d = img.data;
    const cp = Math.cos(pitch * rad), sp = Math.sin(pitch * rad), cy = Math.cos(yaw * rad), sy = Math.sin(yaw * rad);
    let o = 0;
    for (let j = 0; j < RH; j++) {
      const ny = -((j + .5) / RH - .5) * 2 * th;
      for (let i = 0; i < RW; i++) {
        const nx = ((i + .5) / RW - .5) * 2 * th * asp;
        const y1 = ny * cp + sp, z1 = -ny * sp + cp;
        const x2 = nx * cy + z1 * sy, z2 = -nx * sy + z1 * cy;
        const lon = Math.atan2(x2, z2), lat = Math.atan2(y1, Math.hypot(x2, z2));
        let u = ((lon / (2 * Math.PI) + .5) * SW) | 0, v = ((.5 - lat / Math.PI) * SH) | 0;
        if (u >= SW) u = SW - 1; if (v < 0) v = 0; if (v >= SH) v = SH - 1;
        const s = (v * SW + u) * 4;
        d[o++] = srcData[s]; d[o++] = srcData[s + 1]; d[o++] = srcData[s + 2]; d[o++] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    vctx.imageSmoothingEnabled = true; vctx.imageSmoothingQuality = 'high';
    vctx.drawImage(out, 0, 0, view.width, view.height);
  }

  (function loop() {
    if (target) {
      const dy = ((target.yaw - yaw + 540) % 360) - 180;
      yaw += dy * .08; pitch += (target.pitch - pitch) * .08;
      if (Math.abs(dy) < .3) target = null; dirty = true;
    } else if (auto && !dragging) { yaw += .12; dirty = true; }
    if (dirty) { dirty = false; render(); }
    requestAnimationFrame(loop);
  })();

  /* drag + wheel + pinch */
  const pts = new Map(); let pd = 0;
  view.addEventListener('pointerdown', e => { dragging = true; auto = false; target = null; lx = e.clientX; ly = e.clientY; pts.set(e.pointerId, e); view.setPointerCapture(e.pointerId); autoBtn.classList.remove('active'); });
  view.addEventListener('pointermove', e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, e);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], dd = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (pd) { fov = Math.max(40, Math.min(110, fov - (dd - pd) * .2)); dirty = true; } pd = dd; return;
    }
    if (!dragging) return;
    const k = fov / view.clientWidth;
    yaw -= (e.clientX - lx) * k; pitch = Math.max(-75, Math.min(75, pitch + (e.clientY - ly) * k));
    lx = e.clientX; ly = e.clientY; dirty = true;
  });
  const end = e => { dragging = false; pts.delete(e.pointerId); pd = 0; };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  view.addEventListener('wheel', e => { e.preventDefault(); fov = Math.max(40, Math.min(110, fov + e.deltaY * .05)); dirty = true; }, { passive: false });

  /* buttons */
  const autoBtn = document.getElementById('autoBtn');
  document.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-scene]').forEach(x => x.classList.remove('active')); b.classList.add('active');
    loadScene(b.dataset.scene); yaw = 0; pitch = 0;
  }));
  autoBtn.addEventListener('click', () => { auto = !auto; autoBtn.classList.toggle('active', auto); });
  document.getElementById('fsBtn').addEventListener('click', () => {
    const t = document.getElementById('tourBox');
    document.fullscreenElement ? document.exitFullscreen() : (t.requestFullscreen && t.requestFullscreen());
  });
  document.addEventListener('fullscreenchange', () => {
    const fs = !!document.fullscreenElement; view.width = fs ? 1280 : 960; view.height = fs ? 720 : 540; dirty = true;
  });

  loadScene('beach');
})();
