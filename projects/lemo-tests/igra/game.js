// Игра «Краб ловит подарки». Поле 888 x 900 точек.
export const W = 888, H = 900, FLOOR = 800;

export const RULES = {
  lives: 3,
  giftSpeed: 330,
  icicleSpeed: 1150,
  crabSpeed: 900,
  every: 0.75,
  snow: false,
};

export function newGame(rules = {}) {
  return {
    rules: { ...RULES, ...rules },
    time: 0, next: 0.4, x: W / 2, dir: 0,
    score: 0, lives: rules.lives ?? RULES.lives,
    items: [], sparks: [], hurt: 0, happy: 0, over: false,
  };
}

// сверху падает подарок или сосулька
export function drop(game, type, x) {
  const hue = Math.floor(Math.abs(x * 7.3)) % 4;
  game.items.push({ type, x, y: -60, hue });
}

// один шаг игры: краб бежит к точке target
export function step(game, dt, target, random = Math.random) {
  if (game.over) return;
  const r = game.rules;
  game.time += dt;
  game.hurt = Math.max(0, game.hurt - dt);
  game.happy = Math.max(0, game.happy - dt);

  const way = target - game.x;
  const move = Math.min(Math.abs(way), r.crabSpeed * dt);
  game.dir = Math.abs(way) > 4 ? Math.sign(way) : 0;
  game.x += Math.sign(way) * move;
  game.x = Math.max(90, Math.min(W - 90, game.x));

  if (random && game.time > game.next) {
    const type = random() < 0.65 ? 'gift' : 'icicle';
    drop(game, type, 80 + random() * (W - 160));
    game.next = game.time + r.every;
  }

  for (const it of game.items) {
    const gift = it.type === 'gift';
    it.y += (gift ? r.giftSpeed : r.icicleSpeed) * dt;
    const near = Math.abs(it.x - game.x) < 105;
    if (near && it.y > FLOOR - 130 && it.y < FLOOR) {
      it.gone = true;
      game.sparks.push({ x: it.x, y: it.y, t: 0, gift });
      if (gift) { game.score++; game.happy = 0.5; }
      else { game.lives--; game.hurt = 0.9; }
      if (game.lives <= 0) game.over = true;
    }
    if (it.y > FLOOR - 10) it.gone = true;
  }
  game.items = game.items.filter((it) => !it.gone);
  for (const s of game.sparks) s.t += dt;
  game.sparks = game.sparks.filter((s) => s.t < 0.7);
}

// ---- рисунок
const TAU = Math.PI * 2;
const GIFTS = [['#E5433A', '#FFD45E'], ['#2F7BE6', '#FFFFFF'], ['#27A567', '#FFD45E'], ['#9A5BE0', '#FFE3F1']];
function rr(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function shade(g, x, w, a) { g.fillStyle = `rgba(40,60,110,${a})`; g.beginPath(); g.ellipse(x, FLOOR + 4, w, w * 0.15, 0, 0, TAU); g.fill(); }

function gift(g, x, y, hue, turn) {
  const [a, b] = GIFTS[hue];
  g.save(); g.translate(x, y); g.rotate(turn);
  rr(g, -38, -30, 76, 66, 12, a);
  rr(g, -38, 8, 76, 28, [0, 0, 12, 12], 'rgba(0,0,40,.14)');
  rr(g, -44, -40, 88, 24, 9, a);
  rr(g, -44, -40, 88, 9, 6, 'rgba(255,255,255,.28)');
  rr(g, -8, -40, 16, 76, 0, b);
  g.strokeStyle = b; g.lineWidth = 9;
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 15, -52, 14, 9, k * 0.5, 0, TAU); g.stroke(); }
  g.restore();
}

function icicle(g, x, y) {
  const c = g.createLinearGradient(x - 20, 0, x + 20, 0);
  c.addColorStop(0, '#F2FBFF'); c.addColorStop(0.5, '#A9DCF8'); c.addColorStop(1, '#5FA9DE');
  g.fillStyle = c; g.beginPath();
  g.moveTo(x - 20, y - 58); g.quadraticCurveTo(x, y - 74, x + 20, y - 58);
  g.quadraticCurveTo(x + 13, y + 6, x, y + 48); g.quadraticCurveTo(x - 13, y + 6, x - 20, y - 58); g.fill();
}

function crab(g, x, game) {
  const u = 13, run = game.dir ? Math.floor(game.time * 9) % 2 : -1;
  const box = (cx, cy, w, h, c, r = 3) => rr(g, cx * u, cy * u, w * u, h * u, r, c);
  const body = game.hurt > 0 && Math.floor(game.hurt * 12) % 2 ? '#F6B7A2' : '#E07B57';
  g.save(); g.translate(x + (game.hurt > 0.5 ? 6 * Math.sin(game.time * 70) : 0), FLOOR);
  [-5, -3, 2, 4].forEach((k, i) => box(k, -2.2, 1, i % 2 === run ? 1.5 : 2.2, '#C9623F'));
  box(-6, -10, 12, 8, body, 12);
  box(-6, -4, 12, 2, 'rgba(120,40,20,.16)', [0, 0, 12, 12]);
  const up = game.happy > 0 || game.hurt > 0 ? -10 : -6.5;
  box(-8, up, 2.2, 2, body, 5); box(5.8, up, 2.2, 2, body, 5);
  for (const k of [-3.6, 2.6]) {
    if (game.happy > 0) { g.strokeStyle = '#17171C'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc((k + 0.5) * u, -6.6 * u, 10, Math.PI, TAU); g.stroke(); }
    else box(k, game.hurt > 0 ? -7.2 : -8, 1, game.hurt > 0 ? 0.6 : 2, '#17171C');
  }
  g.fillStyle = '#D8352C'; g.beginPath(); g.moveTo(-46, -10.6 * u); g.quadraticCurveTo(-20, -17 * u, 52, -15 * u); g.quadraticCurveTo(28, -13 * u, 42, -10.6 * u); g.fill();
  rr(g, -56, -11.2 * u, 108, 22, 11, '#FFF9F0');
  g.fillStyle = '#FFF9F0'; g.beginPath(); g.arc(56, -14.8 * u, 13, 0, TAU); g.fill();
  g.restore();
}

function heart(g, x, y, on) {
  g.fillStyle = on ? '#FF5A5F' : 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x, y + 22);
  g.bezierCurveTo(x - 38, y - 4, x - 20, y - 30, x, y - 10); g.bezierCurveTo(x + 20, y - 30, x + 38, y - 4, x, y + 22); g.fill();
}

export function draw(g, game) {
  const t = game.time;
  const sky = g.createLinearGradient(0, 0, 0, FLOOR);
  sky.addColorStop(0, '#1B2A6B'); sky.addColorStop(0.6, '#4A6FC4'); sky.addColorStop(1, '#F3A9A0');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(t * 2 + i)})`; g.beginPath(); g.arc((i * 223) % W, (i * 97) % 430, 2 + (i % 3), 0, TAU); g.fill(); }
  g.fillStyle = '#FFF3CF'; g.beginPath(); g.arc(700, 190, 56, 0, TAU); g.fill();
  for (const [y, c, a, f] of [[610, '#8FA6E0', 50, 0.008], [700, '#C3D2F4', 34, 0.011]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, y + a * Math.sin(x * f + y));
    g.lineTo(W, H); g.fill();
  }
  for (const [x, z] of [[70, 1.1], [205, 0.7], [690, 0.8], [815, 1.2]]) {
    rr(g, x - 9 * z, FLOOR - 30 * z, 18 * z, 34 * z, 3, '#7A5238');
    for (let k = 0; k < 3; k++) {
      const y = FLOOR - (190 - k * 52) * z, w = (44 + k * 20) * z;
      g.fillStyle = ['#3BA06E', '#2F8C5F', '#257851'][k]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + 80 * z); g.quadraticCurveTo(x, y + 98 * z, x - w, y + 80 * z); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.36, y + 29 * z); g.quadraticCurveTo(x, y + 20 * z, x - w * 0.36, y + 29 * z); g.fill();
    }
  }
  g.fillStyle = '#F7FAFF'; g.beginPath(); g.roundRect(-20, FLOOR - 8, W + 40, 140, 26); g.fill();
  g.fillStyle = '#DCE6FA'; g.fillRect(0, FLOOR + 46, W, 70);

  if (game.rules.snow) for (let i = 0; i < 90; i++) {
    const y = (i * 131 + t * (60 + (i % 5) * 22)) % (H + 20), x = ((i * 197) % W) + 18 * Math.sin(t + i);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y - 10, 3 + (i % 4), 0, TAU); g.fill();
  }
  for (const it of game.items) {
    const k = Math.max(0, it.y / FLOOR);
    shade(g, it.x, 16 + 34 * k, 0.28 * k);
    if (it.type === 'gift') gift(g, it.x, it.y, it.hue, 0.16 * Math.sin(t * 3 + it.x)); else icicle(g, it.x, it.y);
  }
  shade(g, game.x, 104, 0.3);
  crab(g, game.x, game);
  for (const s of game.sparks) for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU, d = 30 + 150 * s.t;
    g.fillStyle = s.gift ? ['#FFD45E', '#FF7A6B', '#FFFFFF'][i % 3] : '#BFE6FA'; g.globalAlpha = 1 - s.t / 0.7;
    g.beginPath(); g.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 9 * (1 - s.t), 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  rr(g, 24, 24, 300, 78, 39, 'rgba(15,22,60,.55)');
  g.fillStyle = '#FFFFFF'; g.font = '700 42px Inter, Arial, sans-serif'; g.textAlign = 'left';
  g.fillText('Подарки: ' + game.score, 56, 78);
  rr(g, W - 244, 24, 220, 78, 39, 'rgba(15,22,60,.55)');
  for (let i = 0; i < 3; i++) heart(g, W - 196 + i * 62, 66, i < game.lives);
  if (game.over) {
    g.fillStyle = 'rgba(15,22,60,.6)'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFFFFF'; g.textAlign = 'center';
    g.font = '800 84px Inter, Arial, sans-serif'; g.fillText('Игра окончена', W / 2, 400);
    g.font = '600 42px Inter, Arial, sans-serif'; g.fillText('Нажми, чтобы сыграть ещё', W / 2, 480);
  }
}
