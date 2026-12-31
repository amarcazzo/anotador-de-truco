// Fireworks behind the win window. They stop by themselves, to spare the battery
// if the phone is left on the table.

const SHOW_MS = 20000;
const COLORS = ['#ff9a35', '#ffd98f', '#fff3dc', '#74c0ea', '#ff5a4d', '#7fe0a0'];
const GRAVITY = 130; // px per second, per second
const DRAG = 1.5;
const SPARKS = 80;
const TRAIL = 0.14; // seconds of flight each spark leaves behind it

const between = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let frame = 0;

export function stopFireworks() {
  cancelAnimationFrame(frame);
  frame = 0;
}

export function startFireworks(canvas) {
  stopFireworks();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let rockets = [];
  let sparks = [];
  let elapsed = 0;
  let nextLaunch = 0;
  let last = null;

  const fit = () => {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  };

  const launch = () => {
    // Mostly above the window, where there is room to see them.
    const top = height * (Math.random() < 0.75 ? between(0.08, 0.28) : between(0.3, 0.8));
    const x = width * between(0.08, 0.92);
    rockets.push({ x, y: height, top, speed: (height - top) / between(0.6, 0.85), color: pick(COLORS) });
  };

  const burst = ({ x, y, color }) => {
    const reach = Math.min(Math.max(Math.min(width, height) * 0.75, 240), 420);
    const second = pick(COLORS);
    for (let i = 0; i < SPARKS; i++) {
      const angle = (i / SPARKS) * Math.PI * 2 + between(-0.05, 0.05);
      const speed = reach * (i % 2 ? between(0.85, 1) : between(0.3, 0.7));
      sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: between(1, 1.7), color: i % 2 ? color : second,
      });
    }
  };

  const line = (color, alpha, thickness, x1, y1, x2, y2) => {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  const step = (now) => {
    // A long gap (the app was hidden) must not make everything jump.
    const dt = Math.min((now - (last ?? now)) / 1000, 0.05);
    last = now;
    elapsed += dt * 1000;
    fit();
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    if (elapsed < SHOW_MS && elapsed >= nextLaunch) {
      launch();
      if (Math.random() < 0.35) launch();
      nextLaunch = elapsed + between(350, 800);
    }

    rockets = rockets.filter((r) => {
      r.y -= r.speed * dt;
      if (r.y <= r.top) { burst(r); return false; }
      line(r.color, 0.8, 2.5, r.x, r.y, r.x, r.y + 16);
      return true;
    });

    const slow = Math.exp(-DRAG * dt);
    sparks = sparks.filter((s) => {
      s.age += dt;
      if (s.age >= s.life) return false;
      s.vx *= slow;
      s.vy = s.vy * slow + GRAVITY * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const trail = Math.min(TRAIL, s.age);
      line(s.color, 1 - (s.age / s.life) ** 2, 3, s.x, s.y, s.x - s.vx * trail, s.y - s.vy * trail);
      return true;
    });

    const isOver = elapsed >= SHOW_MS && !rockets.length && !sparks.length;
    frame = isOver ? 0 : requestAnimationFrame(step);
  };

  fit();
  ctx.clearRect(0, 0, width, height);
  frame = requestAnimationFrame(step);
}
