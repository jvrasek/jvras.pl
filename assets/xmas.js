// Motyw świąteczny jvras.pl (body.xmas, sezon 1.12–6.01): padający śnieg (rozgarniany kursorem),
// girlanda migających lampek pod menu, czapka Mikołaja na logo. Ten sam wygląd co w launcherze.
(function () {
  'use strict';
  if (!document.body.classList.contains('xmas')) return;

  // czapka na logo w menu
  const brand = document.querySelector('.nav .brand');
  if (brand) brand.insertAdjacentHTML('afterbegin', '<span class="xm-hat" aria-hidden="true"><svg viewBox="0 0 34 30"><path d="M5 22C8 11 15 4 23 4.5c4.5.3 7.5 4 7 9.5-1.6-2.6-4.4-3.6-7.2-2.8.9 3.5 1 7.2.6 10.8z" fill="#d62839"/><path d="M23 4.5c4.5.3 7.5 4 7 9.5-1.6-2.6-4.4-3.6-7.2-2.8C22 9 21 7 19 5.2c1.2-.5 2.6-.8 4-.7z" fill="#a51d2d"/><rect x="2.5" y="19.5" width="24" height="7.5" rx="3.75" fill="#fff"/><rect x="2.5" y="23.5" width="24" height="3.5" rx="1.75" fill="#dfe7f0"/><circle cx="30" cy="15.5" r="3.6" fill="#fff"/><circle cx="31" cy="16.6" r="1.6" fill="#dfe7f0"/></svg></span>');

  // girlanda na samej górze strony: łuki przewodu, żarówki migają falą
  const lights = document.createElement('div');
  lights.className = 'xm-lights';
  lights.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lights);
  function drawLights() {
    const W = innerWidth, top = 2, sag = 9, n = Math.max(2, Math.round(W / 190)), seg = W / n;
    const per = Math.max(3, Math.round(seg / 46)), cols = ['#ff4d5e', '#ffd43b', '#4dabf7', '#51cf66', '#f783ac'];
    let d = 'M-4 ' + top, bulbs = '', k = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * seg;
      d += ' Q' + (x0 + seg / 2).toFixed(1) + ' ' + (top + sag * 2) + ' ' + (x0 + seg + (i === n - 1 ? 4 : 0)).toFixed(1) + ' ' + top;
      for (let j = 1; j <= per; j++) {
        const t = j / (per + 1), x = x0 + seg * t, y = top + 4 * sag * t * (1 - t);
        const ang = Math.atan2(4 * sag * (1 - 2 * t), seg) * 180 / Math.PI, c = cols[k % cols.length];
        bulbs += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')"><rect x="-1.6" y="-.5" width="3.2" height="3" rx=".6" fill="#3a3f47"/>' +
          '<ellipse class="xm-b" cx="0" cy="6.6" rx="2.9" ry="4.2" fill="' + c + '" style="--c:' + c + ';animation-delay:' + ((k % 5) * 0.32 + (k % 2) * 0.11).toFixed(2) + 's"/><ellipse cx="-.9" cy="5.2" rx=".8" ry="1.4" fill="#fff" opacity=".55"/></g>';
        k++;
      }
    }
    lights.innerHTML = '<svg width="' + W + '" height="34" viewBox="0 0 ' + W + ' 34"><path d="' + d + '" fill="none" stroke="#2b3036" stroke-width="1.4"/>' + bulbs + '</svg>';
  }
  drawLights();

  // śnieg: jedna warstwa canvas nad stroną, płatki w różnych „głębokościach”, wiatr, kursor rozgarnia płatki
  const cv = document.createElement('canvas');
  cv.className = 'xm-snow';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, flakes = [], mx = -1e4, my = -1e4, last = performance.now();
  const mk = (init) => { const z = Math.pow(Math.random(), 1.6); return { x: Math.random() * W, y: init ? Math.random() * H : -8 - Math.random() * 40, z, r: 0.7 + z * 2.4, vy: 14 + z * 42, sw: Math.random() * 6.28, sws: 0.5 + Math.random() * 0.9, amp: 4 + z * 14, o: 0.22 + z * 0.6 }; };
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(W < 700 ? 60 : 150, Math.round(W * H / 10000));
    while (flakes.length < n) flakes.push(mk(true));
    flakes.length = n;
  }
  size();
  let rt = 0;
  addEventListener('resize', () => { size(); clearTimeout(rt); rt = setTimeout(drawLights, 120); });
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('mouseleave', () => { mx = my = -1e4; });
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const wind = Math.sin(now / 7000) * 12 + Math.sin(now / 2300) * 4;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (const f of flakes) {
      f.sw += f.sws * dt; f.y += f.vy * dt; f.x += wind * (0.35 + f.z) * dt;
      const dx = f.x - mx, dy = f.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 8100) { const dd = Math.sqrt(d2) || 1, p = (90 - dd) / 90 * 160 * dt; f.x += dx / dd * p; f.y += dy / dd * p * 0.6; }
      if (f.y > H + 8) Object.assign(f, mk(false));
      if (f.x < -20) f.x += W + 40; else if (f.x > W + 20) f.x -= W + 40;
      ctx.globalAlpha = f.o;
      ctx.beginPath(); ctx.arc(f.x + Math.sin(f.sw) * f.amp, f.y, f.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
