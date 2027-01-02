"""build_game.py <out.html>: game.js -> one playable file (mouse, finger or arrow keys)"""
import os,sys
js=open(os.path.dirname(os.path.abspath(__file__))+'/game.js').read().replace('export ','')
open(sys.argv[1],'w').write('''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Краб ловит подарки</title>
<style>html,body{margin:0;height:100%;background:#131c4a;overflow:hidden}body{display:grid;place-items:center}canvas{width:min(100vw,98.6vh);border-radius:20px;touch-action:none}</style>
<canvas id="c" width="888" height="900"></canvas>
<script>
'''+js+'''
// ---- управление
const SLOW = { icicleSpeed: 430, snow: true };
const canvas = document.getElementById('c'), pen = canvas.getContext('2d'), keys = {};
let game = newGame(SLOW), target = W / 2, last = performance.now();
canvas.addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(); target = (e.clientX - b.left) / b.width * W; });
canvas.addEventListener('pointerdown', () => { if (game.over) game = newGame(SLOW); });
addEventListener('keydown', (e) => { keys[e.key] = true; if (game.over && (e.key === ' ' || e.key === 'Enter')) game = newGame(SLOW); });
addEventListener('keyup', (e) => { keys[e.key] = false; });
function frame(now) {
  const dt = Math.min(0.03, (now - last) / 1000); last = now;
  if (keys.ArrowLeft) target = game.x - 60;
  if (keys.ArrowRight) target = game.x + 60;
  step(game, dt, target); draw(pen, game); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
</script></html>
''')
