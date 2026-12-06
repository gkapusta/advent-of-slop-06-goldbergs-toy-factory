// The stages Goldberg can put between the marble and the teddy bear. Each one takes the marble in on the left,
// does something nobody asked for, and lets a marble out on the right.
// draw(c, u, t, broken): u is the progress through the stage, 0 before the marble arrives and 1 after it left.
import { FLOOR, H, INK, R, ROLL, W, along, ease, elf, hop, marble, plank, room, say, seg, teddy } from './kit';
import { drawPelican } from './riders';
import { type Ctx, clamp, ellipse, hash, lerp, rounded } from './util';

export type Source = 'contraption' | 'game' | 'internet' | 'office' | 'cameo';

export interface Stage {
  id: string;
  name: string;
  from: Source;
  why: string; // Goldberg's reason
  fault: string; // what goes wrong with it
  secs: number;
  parts: number; // moving parts, for the statistics
  inY: number;
  outY: number;
  draw(c: Ctx, u: number, t: number, broken: boolean): void;
}

const live = (u: number): boolean => u > 0 && u < 1;

const ramp: Stage = {
  id: 'ramp',
  name: 'Marble run',
  from: 'contraption',
  why: 'Gravity is free. We should use more of it.',
  fault: 'The marble stopped to enjoy the view.',
  secs: 2.8,
  parts: 3,
  inY: 34,
  outY: ROLL,
  draw(c, u) {
    room(c);
    c.strokeStyle = '#8a7a66';
    c.lineWidth = 3;
    c.beginPath();
    for (const [x, y] of [
      [60, 52],
      [200, 66],
      [230, 106],
      [100, 120],
    ] as const) {
      c.moveTo(x, y);
      c.lineTo(x, FLOOR);
    }
    c.stroke();
    plank(c, 20, 46, 250, 70);
    plank(c, 276, 100, 58, 124);
    plank(c, 258, 62, 258, 78, '#7d8598');
    plank(c, 46, 116, 46, 132, '#7d8598');
    if (live(u)) marble(c, ...along([18, 34, 246, 59, 262, 90, 62, 113, 44, ROLL, 304, ROLL], u));
  },
};

const DOMINO = ['#d8342c', '#f4f1e6', '#2f8f4e'] as const;
const dominoes: Stage = {
  id: 'dominoes',
  name: 'Dominoes',
  from: 'contraption',
  why: 'Nine dominoes. For redundancy.',
  fault: 'Domino five is thinking about it.',
  secs: 2.6,
  parts: 9,
  inY: ROLL,
  outY: ROLL,
  draw(c, u) {
    room(c, '#e9efe4');
    for (let i = 8; i >= 0; i--) {
      const start = 0.15 + i * 0.065;
      const a = ease(seg(u, start, start + 0.13)) * (i === 8 ? 1.02 : 1.16);
      c.save();
      c.translate(74 + i * 21, FLOOR);
      c.rotate(a);
      c.fillStyle = DOMINO[i % 3] as string;
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.fillRect(-8, -44, 8, 44);
      c.strokeRect(-8, -44, 8, 44);
      c.fillStyle = i % 3 === 1 ? INK : '#ffffff';
      for (const y of [-36, -28, -14]) c.fillRect(-5.5, y, 3, 3);
      c.restore();
    }
    if (u > 0) marble(c, lerp(18, 58, seg(u, 0, 0.15)), ROLL);
    if (u < 1) marble(c, lerp(266, 304, ease(seg(u, 0.79, 1))), ROLL, '#e0a528');
  },
};

const cat: Stage = {
  id: 'cat',
  name: 'Cat',
  from: 'internet',
  why: 'The cat is load-bearing.',
  fault: 'The cat is asleep.',
  secs: 3.8,
  parts: 1,
  inY: 101,
  outY: ROLL,
  draw(c, u, t, broken) {
    room(c, '#e4ecf3');
    // A picture on the wall, slightly crooked.
    c.save();
    c.translate(240, 44);
    c.rotate(0.06);
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#8a6a45';
    c.lineWidth = 3;
    c.fillRect(-20, -15, 40, 30);
    c.strokeRect(-20, -15, 40, 30);
    c.fillStyle = '#e07a2a';
    c.beginPath();
    c.arc(0, 3, 8, Math.PI, 0);
    c.fill();
    c.restore();
    plank(c, 232, 160, 292, 172, '#7d8598');
    // Table.
    c.fillStyle = '#7b5433';
    c.fillRect(160, 112, 8, FLOOR - 112);
    c.fillRect(20, 112, 8, FLOOR - 112);
    c.fillStyle = '#9a6a3c';
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillRect(0, 108, 190, 8);
    c.strokeRect(-2, 108, 192, 8);
    // Where the marble is.
    const push = ease(seg(u, 0.5, 0.78));
    let mx = lerp(18, 168, seg(u, 0, 0.2)) + push * 27;
    let my = 101;
    if (u > 0.78) {
      const k = seg(u, 0.78, 0.9);
      mx = lerp(195, 236, k);
      my = lerp(101, 153, k * k);
    }
    if (u > 0.9) [mx, my] = along([236, 153, 304, ROLL], seg(u, 0.9, 1));
    // The cat.
    const sway = Math.sin(t * 2.2) * 6;
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(98, 100);
    c.bezierCurveTo(70, 104, 62 + sway, 86, 70 + sway, 70);
    c.stroke();
    c.strokeStyle = '#e8923a';
    c.lineWidth = 4.5;
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillStyle = '#e8923a';
    ellipse(c, 120, 84, 26, 24);
    c.fill();
    c.stroke();
    c.fillStyle = '#f6e2c4';
    ellipse(c, 126, 92, 12, 14);
    c.fill();
    c.fillStyle = '#e8923a';
    for (const ex of [124, 148]) {
      c.beginPath();
      c.moveTo(ex - 7, 44);
      c.lineTo(ex, 28);
      c.lineTo(ex + 7, 44);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.arc(136, 54, 17, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.strokeStyle = '#b86a1e';
    c.lineWidth = 2;
    c.beginPath();
    for (const sx of [130, 136, 142]) {
      c.moveTo(sx, 38);
      c.lineTo(sx, 44);
    }
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    const asleep = broken || (!live(u) && Math.sin(t * 0.7) > 0.96);
    // It watches the marble arrive, looks at you, then looks at the marble again.
    const look = u <= 0 ? -1 : u < 0.2 ? lerp(-1, 1, seg(u, 0, 0.2)) : u < 0.5 ? 0 : 1;
    for (const ex of [129, 143]) {
      if (asleep) {
        c.beginPath();
        c.arc(ex, 52, 3.5, 0.15, Math.PI - 0.15);
        c.stroke();
      } else {
        c.fillStyle = '#d9f0a8';
        ellipse(c, ex, 52, 4.2, u > 0.2 && u < 0.5 ? 5 : 4);
        c.fill();
        c.stroke();
        c.fillStyle = INK;
        ellipse(c, ex + look * 1.6, 52 + (look === 0 ? 0 : 1), 1.6, 3.2);
        c.fill();
      }
    }
    c.fillStyle = '#e07a8a';
    c.beginPath();
    c.moveTo(134, 59);
    c.lineTo(138, 59);
    c.lineTo(136, 62);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(152, 58);
    c.lineTo(164, 55);
    c.moveTo(152, 61);
    c.lineTo(164, 63);
    c.moveTo(120, 58);
    c.lineTo(108, 55);
    c.moveTo(120, 61);
    c.lineTo(108, 63);
    c.lineWidth = 1;
    c.stroke();
    // The paw.
    const reach = u > 0.44 && u < 0.86 ? ease(seg(u, 0.44, 0.52)) : 0;
    c.strokeStyle = INK;
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(138, 98);
    c.lineTo(lerp(142, 160 + push * 27, reach), lerp(104, 100, reach));
    c.stroke();
    c.strokeStyle = '#f6e2c4';
    c.lineWidth = 6;
    c.stroke();
    if (asleep) {
      c.fillStyle = INK;
      c.font = 'bold 12px system-ui, sans-serif';
      c.textAlign = 'left';
      for (let i = 0; i < 3; i++) c.fillText('z', 158 + i * 9, 34 - i * 9 - ((t * 6) % 6));
    }
    if (live(u)) marble(c, mx, my);
  },
};

const boot: Stage = {
  id: 'boot',
  name: 'Boot',
  from: 'contraption',
  why: 'A marble that has been kicked respects the process.',
  fault: 'The lace came undone.',
  secs: 2.4,
  parts: 2,
  inY: ROLL,
  outY: 58,
  draw(c, u) {
    room(c, '#f1e6d6');
    const swing = seg(u, 0.25, 0.5);
    const a = u >= 0.5 ? lerp(0.5, 0.12, ease(seg(u, 0.5, 0.85))) : lerp(-1.1, 0.5, swing * swing);
    // Funnel on the right.
    c.fillStyle = '#8f98a8';
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(262, 30);
    c.lineTo(282, 50);
    c.lineTo(282, 68);
    c.lineTo(262, 68);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#7b5433';
    c.fillRect(106, 0, 12, 36);
    c.save();
    c.translate(112, 34);
    c.rotate(-a);
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, 96);
    c.stroke();
    c.strokeStyle = '#b98a5c';
    c.lineWidth = 4;
    c.stroke();
    // The boot.
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillStyle = '#6b4127';
    c.beginPath();
    c.moveTo(-9, 84);
    c.lineTo(9, 84);
    c.lineTo(9, 108);
    c.quadraticCurveTo(28, 110, 28, 122);
    c.lineTo(-9, 122);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = INK;
    c.fillRect(-10, 122, 39, 4);
    c.strokeStyle = '#e9d9b0';
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      c.moveTo(1, 90 + i * 6);
      c.lineTo(8, 92 + i * 6);
    }
    c.stroke();
    c.restore();
    c.fillStyle = '#8f98a8';
    c.strokeStyle = INK;
    c.beginPath();
    c.arc(112, 34, 6, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    if (!live(u)) return;
    if (u < 0.46) marble(c, lerp(18, 128, seg(u, 0, 0.25)), ROLL);
    else marble(c, ...hop(128, ROLL, 300, 58, 62, seg(u, 0.46, 1)));
  },
};

// A little pixel elf for the platform game.
function pixelElf(c: Ctx, x: number, y: number, step: number, cheer: boolean): void {
  const px = (dx: number, dy: number, w: number, h: number, colour: string): void => {
    c.fillStyle = colour;
    c.fillRect(Math.round(x + dx * 3), Math.round(y + dy * 3), w * 3, h * 3);
  };
  px(-1, -9, 2, 1, '#2f8f4e');
  px(-2, -8, 4, 1, '#2f8f4e');
  px(-2, -7, 4, 2, '#f0c9a8');
  px(0, -7, 1, 1, '#1c2030');
  px(-2, -5, 4, 3, '#d8342c');
  px(cheer ? -3 : -3, cheer ? -7 : -5, 1, 2, '#d8342c');
  px(2, cheer ? -7 : -5, 1, 2, '#d8342c');
  px(-2, -2, 1, 2, '#3a3f4c');
  px(1, -2, 1, 2, '#3a3f4c');
  if (step > 0) px(-3, -1, 1, 1, '#3a3f4c');
  else px(2, -1, 1, 1, '#3a3f4c');
}

const platformer: Stage = {
  id: 'platformer',
  name: 'Platform game',
  from: 'game',
  why: 'The marble must reach the end of level six. It builds character.',
  fault: 'Game over. Insert coin.',
  secs: 3.2,
  parts: 6,
  inY: ROLL,
  outY: 70,
  draw(c, u, t) {
    c.fillStyle = '#152238';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 22; i++) c.fillRect(Math.floor(hash(i) * 100) * 3, Math.floor(hash(i + 40) * 40) * 3, 3, 3);
    const block = (x: number, y: number, n: number): void => {
      for (let i = 0; i < n; i++) {
        c.fillStyle = '#9a5a2b';
        c.fillRect(x + i * 12, y, 12, 12);
        c.fillStyle = '#c47a3a';
        c.fillRect(x + i * 12, y, 12, 3);
        c.fillStyle = '#6b3d1c';
        c.fillRect(x + i * 12 + 9, y + 3, 3, 9);
      }
    };
    for (let x = 0; x < W; x += 12) {
      c.fillStyle = '#4caf50';
      c.fillRect(x, FLOOR, 12, 6);
      c.fillStyle = x % 24 === 0 ? '#8a5a2b' : '#7a4f25';
      c.fillRect(x, FLOOR + 6, 12, H - FLOOR - 6);
    }
    block(114, 128, 5);
    block(198, 88, 6);
    c.fillStyle = '#8f98a8';
    c.fillRect(276, 58, 24, 24);
    c.fillStyle = '#6d7686';
    c.fillRect(270, 55, 9, 30);
    // The elf: run, jump, run, jump, run, throw.
    let ex = 48;
    let ey = FLOOR;
    if (u > 0.1) [ex, ey] = [lerp(48, 94, seg(u, 0.1, 0.25)), FLOOR];
    if (u > 0.25) [ex, ey] = hop(94, FLOOR, 128, 128, 26, seg(u, 0.25, 0.42));
    if (u > 0.42) [ex, ey] = [lerp(128, 164, seg(u, 0.42, 0.52)), 128];
    if (u > 0.52) [ex, ey] = hop(164, 128, 212, 88, 26, seg(u, 0.52, 0.7));
    if (u > 0.7) [ex, ey] = [lerp(212, 250, seg(u, 0.7, 0.8)), 88];
    const moving = u > 0.1 && u < 0.8;
    pixelElf(c, ex, ey, moving ? Math.sin(t * 24) : 0, u >= 0.8);
    if (live(u)) {
      let [cx, cy] = hop(18, ROLL, 48, FLOOR - 36, 10, seg(u, 0, 0.1));
      if (u > 0.1) [cx, cy] = [ex, ey - 36];
      if (u > 0.8) [cx, cy] = hop(250, 52, 304, 70, 16, seg(u, 0.8, 1));
      c.fillStyle = '#d8342c';
      c.fillRect(Math.round(cx - 6), Math.round(cy - 6), 12, 12);
      c.fillStyle = '#ff8a7a';
      c.fillRect(Math.round(cx - 3), Math.round(cy - 3), 3, 3);
    }
    c.fillStyle = '#ffffff';
    c.font = 'bold 10px ui-monospace, Menlo, monospace';
    c.textAlign = 'left';
    c.fillText(`SCORE ${String(Math.floor(clamp(u, 0, 1) * 12) * 100).padStart(6, '0')}`, 8, 14);
    c.textAlign = 'right';
    c.fillText('LEVEL 6', W - 8, 14);
  },
};

const hamster: Stage = {
  id: 'hamster',
  name: 'Hamster lift',
  from: 'contraption',
  why: 'Renewable energy. He is paid in sunflower seeds.',
  fault: 'The hamster wants a contract.',
  secs: 3.4,
  parts: 14,
  inY: ROLL,
  outY: 40,
  draw(c, u, t, broken) {
    room(c, '#efe9dc');
    const running = live(u) && !broken && u > 0.18 && u < 0.88;
    const spin = running ? t * 9 : 0;
    // Lift.
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(231, 34);
    c.lineTo(231, 164);
    c.moveTo(249, 34);
    c.lineTo(249, 164);
    c.stroke();
    for (const y of [34, 164]) {
      c.fillStyle = '#8f98a8';
      c.beginPath();
      c.arc(240, y, 9, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    const lift = ease(seg(u, 0.2, 0.85));
    for (let i = 0; i < 4; i++) {
      const y = 44 + ((i * 30 + (1 - lift) * 120) % 120);
      c.fillStyle = '#c9a15a';
      c.fillRect(219, y, 12, 5);
      c.strokeRect(219, y, 12, 5);
    }
    // Belt from the wheel to the lift.
    c.strokeStyle = '#3a3f4c';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(84, 96);
    c.lineTo(240, 158);
    c.moveTo(84, 104);
    c.lineTo(240, 170);
    c.stroke();
    // Wheel.
    c.strokeStyle = '#7b5433';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(84, 100);
    c.lineTo(52, FLOOR);
    c.moveTo(84, 100);
    c.lineTo(116, FLOOR);
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(84, 100, 44, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 1;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = spin + (i * Math.PI) / 4;
      c.moveTo(84, 100);
      c.lineTo(84 + Math.cos(a) * 43, 100 + Math.sin(a) * 43);
    }
    c.stroke();
    // Hamster.
    const hx = 84 + (running ? Math.sin(t * 5) * 3 : 0);
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillStyle = '#e2b877';
    ellipse(c, hx, 130, 15, 10);
    c.fill();
    c.stroke();
    c.fillStyle = '#f7ead2';
    ellipse(c, hx + 2, 134, 9, 5);
    c.fill();
    c.fillStyle = '#e2b877';
    c.beginPath();
    c.arc(hx + 9, 119, 3.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(hx + 10, 127, 1.5, 0, Math.PI * 2);
    c.arc(hx + 15.5, 131, 1.2, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    for (const [dx, phase] of [
      [-7, 0],
      [5, Math.PI],
    ] as const) {
      const kick = running ? Math.sin(t * 30 + phase) * 4 : 0;
      c.moveTo(hx + dx, 138);
      c.lineTo(hx + dx + kick, 143);
    }
    c.stroke();
    if (broken) {
      c.fillStyle = '#ffffff';
      c.fillRect(hx - 18, 86, 36, 16);
      c.strokeRect(hx - 18, 86, 36, 16);
      c.fillStyle = '#d8342c';
      c.font = 'bold 9px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('STRAJK', hx, 97);
      c.beginPath();
      c.moveTo(hx, 102);
      c.lineTo(hx, 122);
      c.stroke();
    }
    if (!live(u)) return;
    if (u < 0.2) marble(c, lerp(18, 225, seg(u, 0, 0.2)), ROLL);
    else if (u < 0.85) marble(c, 225, lerp(ROLL, 40, lift));
    else marble(c, ...along([225, 40, 240, 20, 258, 38, 304, 40], seg(u, 0.85, 1)));
  },
};

const loading: Stage = {
  id: 'loading',
  name: 'Loading bar',
  from: 'internet',
  why: 'The marble needs to be installed before use.',
  fault: 'Marble Setup is not responding.',
  secs: 4.4,
  parts: 0,
  inY: 100,
  outY: 100,
  draw(c, u, _t, broken) {
    c.fillStyle = '#0f8080';
    c.fillRect(0, 0, W, H);
    if (live(u) && u < 0.08) marble(c, lerp(18, 46, seg(u, 0, 0.08)), 100);
    if (live(u) && u > 0.9) marble(c, lerp(256, 304, seg(u, 0.9, 1)), 100);
    c.fillStyle = '#c8c8c8';
    c.fillRect(40, 42, 220, 116);
    c.fillStyle = '#ffffff';
    c.fillRect(40, 42, 220, 2);
    c.fillRect(40, 42, 2, 116);
    c.fillStyle = '#6a6a6a';
    c.fillRect(40, 156, 220, 2);
    c.fillRect(258, 42, 2, 116);
    c.fillStyle = '#0a246a';
    c.fillRect(44, 46, 212, 18);
    c.fillStyle = '#ffffff';
    c.font = 'bold 10px system-ui, sans-serif';
    c.textAlign = 'left';
    c.fillText(broken ? 'Marble Setup (Not Responding)' : 'Marble Setup', 50, 58.5);
    c.fillStyle = '#c8c8c8';
    c.fillRect(240, 49, 12, 12);
    c.fillStyle = INK;
    c.fillText('×', 242.5, 59);
    const pct = u <= 0 ? 0 : u < 0.25 ? Math.floor(seg(u, 0.08, 0.25) * 99) : u < 0.86 ? 99 : 100;
    const left = u <= 0 ? 'Waiting for a marble.' : u < 0.25 ? 'About 1 minute remaining' : u < 0.45 ? 'About 1 second remaining' : u < 0.66 ? 'About 1 second remaining. Still.' : u < 0.86 ? 'Any moment now' : 'Done.';
    c.font = '10px system-ui, sans-serif';
    c.fillText(u <= 0 ? 'Ready to install marble.' : 'Installing marble. Please wait.', 54, 84);
    c.fillText(left, 54, 132);
    c.fillStyle = '#ffffff';
    c.fillRect(54, 96, 192, 18);
    c.strokeStyle = '#6a6a6a';
    c.lineWidth = 1;
    c.strokeRect(54.5, 96.5, 191, 17);
    c.fillStyle = '#0a246a';
    for (let i = 0; i < Math.floor((pct / 100) * 19); i++) c.fillRect(57 + i * 10, 99, 8, 12);
    c.fillStyle = INK;
    c.textAlign = 'right';
    c.fillText(`${pct}%`, 246, 132);
    c.fillStyle = '#c8c8c8';
    c.strokeRect(190.5, 138.5, 56, 14);
    c.fillStyle = '#8a8a8a';
    c.textAlign = 'center';
    c.fillText('Cancel', 218.5, 149);
  },
};

const candle: Stage = {
  id: 'candle',
  name: 'Candle and anvil',
  from: 'contraption',
  why: 'Fire, rope, an anvil. The classics.',
  fault: 'The candle went out. There is a draught.',
  secs: 3.6,
  parts: 6,
  inY: ROLL,
  outY: ROLL,
  draw(c, u, t, broken) {
    room(c, '#f0e4d2');
    const lit = u > 0.25 && !broken;
    const burn = seg(u, 0.25, 0.62);
    const snapped = u >= 0.62;
    const fall = seg(u, 0.62, 0.73);
    const anvilTop = lerp(62, 122, fall * fall);
    const squash = u >= 0.73 ? 1 : 0;
    // Rope: floor ring, up past the flame, over two pulleys, down to the anvil.
    c.strokeStyle = '#c9a15a';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    c.beginPath();
    if (!snapped) {
      c.moveTo(152, FLOOR - 2);
      c.lineTo(152, 22);
    } else {
      c.moveTo(152, lerp(112, 22, seg(u, 0.62, 0.7)));
      c.lineTo(152, 22);
      c.moveTo(152, FLOOR - 2);
      c.quadraticCurveTo(140, FLOOR - 14, 132, FLOOR - 3);
    }
    c.moveTo(152, 22);
    c.lineTo(222, 22);
    c.lineTo(222, anvilTop);
    c.stroke();
    if (burn > 0 && !snapped) {
      c.strokeStyle = `rgba(40,20,10,${burn})`;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(152, 108);
      c.lineTo(152, 122);
      c.stroke();
    }
    for (const x of [152, 222]) {
      c.fillStyle = '#8f98a8';
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(x, 22, 7, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillRect(x - 1.5, 0, 3, 16);
    }
    // Lighter, tipped over by the marble.
    c.save();
    c.translate(100, FLOOR);
    c.rotate(ease(seg(u, 0.15, 0.25)) * 0.55);
    c.fillStyle = '#b8bfcc';
    c.strokeStyle = INK;
    c.fillRect(-6, -24, 12, 24);
    c.strokeRect(-6, -24, 12, 24);
    c.fillStyle = '#6d7686';
    c.fillRect(-6, -30, 12, 6);
    if (u > 0.15 && u < 0.4) {
      c.fillStyle = '#ffb02e';
      ellipse(c, 0, -36, 3, 6);
      c.fill();
    }
    c.restore();
    // Candle.
    c.fillStyle = '#f7f1dc';
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillRect(132, 128, 12, 40);
    c.strokeRect(132, 128, 12, 40);
    c.beginPath();
    c.moveTo(138, 128);
    c.lineTo(138, 123);
    c.stroke();
    if (lit) {
      const f = Math.sin(t * 17) * 1.5;
      c.fillStyle = '#ffb02e';
      c.beginPath();
      c.moveTo(134, 122);
      c.quadraticCurveTo(140 + f, 108, 150, 110 + f);
      c.quadraticCurveTo(146, 122, 138, 124);
      c.closePath();
      c.fill();
      c.fillStyle = '#fff3b0';
      ellipse(c, 139, 119, 2.5, 4);
      c.fill();
      if (!snapped) {
        c.fillStyle = 'rgba(90,90,90,0.35)';
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.9 + i / 3) % 1;
          c.beginPath();
          c.arc(154 + Math.sin(k * 6 + i) * 4, 104 - k * 40, 3 + k * 4, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    // Bellows under the anvil.
    const top = squash ? 158 : 146;
    c.fillStyle = '#8a5a2b';
    c.strokeStyle = INK;
    c.beginPath();
    c.moveTo(196, top);
    c.lineTo(248, top);
    c.lineTo(256, FLOOR - 5);
    c.lineTo(248, FLOOR);
    c.lineTo(196, FLOOR);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    for (let i = 1; i < 4; i++) {
      c.moveTo(200 + i * 11, top);
      c.lineTo(200 + i * 11, FLOOR);
    }
    c.stroke();
    if (u > 0.73 && u < 0.86) {
      c.fillStyle = `rgba(255,255,255,${1 - seg(u, 0.73, 0.86)})`;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(262 + i * 7 + seg(u, 0.73, 0.86) * 10, FLOOR - 8 - i * 3, 5 + i, 0, Math.PI * 2);
        c.fill();
      }
    }
    // Anvil.
    c.fillStyle = '#3a3f4c';
    c.strokeStyle = INK;
    c.beginPath();
    c.moveTo(200, anvilTop);
    c.lineTo(250, anvilTop);
    c.lineTo(240, anvilTop + 9);
    c.lineTo(232, anvilTop + 9);
    c.lineTo(232, anvilTop + 16);
    c.lineTo(240, anvilTop + 24);
    c.lineTo(204, anvilTop + 24);
    c.lineTo(212, anvilTop + 16);
    c.lineTo(212, anvilTop + 9);
    c.closePath();
    c.fill();
    c.stroke();
    if (u > 0) marble(c, lerp(18, 87, seg(u, 0, 0.15)), ROLL);
    if (u < 1) marble(c, lerp(268, 304, ease(seg(u, 0.74, 1))), ROLL, '#e0a528');
  },
};

const office: Stage = {
  id: 'office',
  name: 'Okienko 3',
  from: 'office',
  why: 'Nothing leaves this factory without a stamp.',
  fault: 'Wrong window. This is window 3. It needs window 5.',
  secs: 4.6,
  parts: 2,
  inY: 121,
  outY: 121,
  draw(c, u, t, broken) {
    // The two-colour wall of every office.
    c.fillStyle = '#eee9d6';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#a9c4a4';
    c.fillRect(0, 96, W, H - 96);
    c.fillStyle = '#7fa07a';
    c.fillRect(0, 94, W, 3);
    // The window.
    c.fillStyle = '#d9e6ee';
    c.strokeStyle = '#7b5433';
    c.lineWidth = 5;
    c.fillRect(84, 34, 144, 94);
    // The clerk.
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillStyle = '#8f5aa8';
    c.beginPath();
    c.moveTo(126, 128);
    c.quadraticCurveTo(128, 100, 156, 100);
    c.quadraticCurveTo(184, 100, 186, 128);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#8a5a2b';
    c.beginPath();
    c.arc(156, 62, 9, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#f0c9a8';
    c.beginPath();
    c.arc(156, 82, 15, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#8a5a2b';
    c.beginPath();
    c.arc(156, 78, 15.5, Math.PI * 1.02, Math.PI * 1.98);
    c.quadraticCurveTo(156, 72, 140.5, 77);
    c.fill();
    c.strokeRect(146, 79, 8, 6);
    c.strokeRect(158, 79, 8, 6);
    c.beginPath();
    c.moveTo(154, 82);
    c.lineTo(158, 82);
    c.moveTo(151, 91);
    c.lineTo(161, 91);
    c.stroke();
    // The blind comes down for the break.
    const down = broken ? 1 : ease(seg(u, 0.12, 0.2)) - ease(seg(u, 0.52, 0.6));
    if (down > 0) {
      c.fillStyle = '#d9c9a0';
      c.fillRect(84, 34, 144, 94 * down);
      c.strokeStyle = 'rgba(0,0,0,0.15)';
      c.lineWidth = 1;
      c.beginPath();
      for (let y = 42; y < 34 + 94 * down; y += 8) {
        c.moveTo(84, y);
        c.lineTo(228, y);
      }
      c.stroke();
      if (down > 0.7) {
        c.fillStyle = '#ffffff';
        c.strokeStyle = INK;
        c.lineWidth = 1.5;
        c.fillRect(118, 62, 76, 34);
        c.strokeRect(118, 62, 76, 34);
        c.fillStyle = '#c8202f';
        c.font = 'bold 14px system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText('PRZERWA', 156, 80);
        c.fillStyle = INK;
        c.font = '8px system-ui, sans-serif';
        c.fillText('zaraz wracam', 156, 91);
      }
    }
    c.strokeStyle = '#7b5433';
    c.lineWidth = 5;
    c.strokeRect(84, 34, 144, 94);
    // Sign and ticket display.
    c.fillStyle = '#17479e';
    c.fillRect(120, 10, 72, 16);
    c.fillStyle = '#ffffff';
    c.font = 'bold 10px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText('OKIENKO 3', 156, 21.5);
    c.fillStyle = '#14161c';
    c.fillRect(240, 40, 50, 22);
    c.fillStyle = '#ff4b2e';
    c.font = 'bold 13px ui-monospace, Menlo, monospace';
    c.fillText(u > 0 && u < 1 ? 'A147' : 'A146', 265, 56);
    // Counter, with the fern.
    c.fillStyle = '#9a6a3c';
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillRect(-2, 128, W + 4, 8);
    c.strokeRect(-2, 128, W + 4, 8);
    c.fillStyle = '#7b5433';
    c.fillRect(0, 136, W, H - 136);
    c.fillStyle = '#b5533c';
    c.beginPath();
    c.moveTo(34, 128);
    c.lineTo(58, 128);
    c.lineTo(54, 110);
    c.lineTo(38, 110);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = '#2f8f4e';
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      c.beginPath();
      c.moveTo(46, 110);
      c.quadraticCurveTo(46 + Math.cos(a) * 14, 96 + Math.sin(a) * 4, 46 + Math.cos(a) * 30 + Math.sin(t + i) * 0.6, 100 + Math.sin(a) * 26 + 16);
      c.stroke();
    }
    // The form, and the stamp.
    c.fillStyle = '#ffffff';
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(178, 122);
    c.lineTo(214, 122);
    c.lineTo(220, 128);
    c.lineTo(172, 128);
    c.closePath();
    c.fill();
    c.stroke();
    if (u > 0.7) {
      c.strokeStyle = '#c8202f';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(196, 125, 9, 2.4, 0, 0, Math.PI * 2);
      c.stroke();
    }
    const thump = u > 0.62 && u < 0.8 ? Math.sin(seg(u, 0.62, 0.8) * Math.PI) : 0;
    if (thump > 0) {
      c.strokeStyle = '#8f5aa8';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(178, 112);
      c.lineTo(196, lerp(100, 112, thump));
      c.stroke();
      c.fillStyle = '#3a3f4c';
      c.fillRect(190, lerp(98, 114, thump), 12, 10);
    }
    if (live(u)) marble(c, u < 0.8 ? lerp(18, 110, seg(u, 0, 0.12)) : lerp(110, 304, seg(u, 0.8, 1)), 121);
  },
};

// Paddle game: where the ball is, and which stretch of its path it is on.
const RALLY = [18, 100, 244, 58, 58, 128, 244, 150, 58, 84, 304, 102] as const;

const paddles: Stage = {
  id: 'paddles',
  name: 'Paddle game',
  from: 'game',
  why: 'Four rallies. Then the right paddle lets it through, out of politeness.',
  fault: 'Player two has left the game.',
  secs: 3.4,
  parts: 2,
  inY: 100,
  outY: 102,
  draw(c, u) {
    c.fillStyle = '#0b0d12';
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    for (let y = 6; y < H; y += 16) c.fillRect(148.5, y, 3, 9);
    const [bx, by] = live(u) ? along(RALLY, u) : [150, 100];
    const last = u > 0.82;
    c.fillStyle = '#ffffff';
    c.fillRect(46, clamp(by, 22, H - 22) - 18, 6, 36);
    c.fillRect(248, (last ? lerp(by, 160, seg(u, 0.82, 0.9)) : clamp(by, 22, H - 22)) - 18, 6, 36);
    if (live(u)) c.fillRect(bx - 4, by - 4, 8, 8);
    c.font = 'bold 26px ui-monospace, Menlo, monospace';
    c.textAlign = 'center';
    c.fillText(u > 0.95 ? '1' : '0', 112, 34);
    c.fillText('0', 188, 34);
    // Scan lines.
    c.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
  },
};

const ai: Stage = {
  id: 'ai',
  name: 'AI inspection',
  from: 'internet',
  why: 'Every modern factory has AI. It checks that the marble is a marble.',
  fault: 'It is 97% sure the marble is a muffin.',
  secs: 3.6,
  parts: 3,
  inY: 143,
  outY: 143,
  draw(c, u, t, broken) {
    room(c, '#e3e9f1', '#8f98a8');
    const moving = (u > 0 && u < 0.25) || (u > 0.82 && u < 1);
    // Conveyor.
    c.fillStyle = '#3a3f4c';
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    rounded(c, -10, 150, W + 20, 14, 7);
    c.fill();
    c.stroke();
    c.strokeStyle = '#8f98a8';
    c.setLineDash([8, 10]);
    c.lineDashOffset = moving ? -t * 80 : 0;
    c.beginPath();
    c.moveTo(0, 153);
    c.lineTo(W, 153);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#6d7686';
    for (const x of [40, 150, 260]) c.fillRect(x - 4, 164, 8, 6);
    // The inspector.
    const scanning = u > 0.25 && u < 0.7 && !broken;
    c.fillStyle = '#6d7686';
    c.fillRect(146, 0, 8, 34);
    c.fillStyle = '#2a2f42';
    c.strokeStyle = INK;
    rounded(c, 94, 30, 112, 46, 6);
    c.fill();
    c.stroke();
    c.fillStyle = '#0d1a14';
    c.fillRect(100, 36, 100, 28);
    c.fillStyle = broken ? '#ff8a4a' : '#5cf08a';
    c.font = 'bold 9px ui-monospace, Menlo, monospace';
    c.textAlign = 'left';
    const lines = broken ? ['MUFFIN  97%', 'blueberry?'] : u <= 0 || u >= 1 ? ['READY', ''] : u < 0.25 ? ['object detected', ''] : u < 0.7 ? [`thinking${'.'.repeat(1 + (Math.floor(t * 4) % 3))}`, 'is this a marble'] : ['MARBLE  51%', 'probably fine'];
    c.fillText(lines[0] as string, 105, 47);
    c.fillText(lines[1] as string, 105, 58);
    c.fillStyle = '#2a2f42';
    c.beginPath();
    c.moveTo(138, 76);
    c.lineTo(162, 76);
    c.lineTo(157, 88);
    c.lineTo(143, 88);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = scanning ? '#5cf08a' : broken ? '#ff8a4a' : '#8fd3ff';
    c.beginPath();
    c.arc(150, 84, 4, 0, Math.PI * 2);
    c.fill();
    if (scanning) {
      const sweep = Math.sin(t * 6) * 12;
      c.fillStyle = 'rgba(92,240,138,0.28)';
      c.beginPath();
      c.moveTo(150, 86);
      c.lineTo(132 + sweep, 150);
      c.lineTo(168 + sweep, 150);
      c.closePath();
      c.fill();
    }
    c.fillStyle = u > 0.7 && u < 1 && !broken ? '#5cf08a' : '#3a4a40';
    c.beginPath();
    c.arc(194, 70, 2.5, 0, Math.PI * 2);
    c.fill();
    if (live(u)) marble(c, u < 0.82 ? lerp(18, 150, seg(u, 0, 0.25)) : lerp(150, 304, seg(u, 0.82, 1)), 143);
  },
};

const duck: Stage = {
  id: 'duck',
  name: 'Rubber duck',
  from: 'internet',
  why: 'Explain the problem to the duck. Then ride the duck.',
  fault: 'Somebody pulled the plug.',
  secs: 3.8,
  parts: 2,
  inY: 48,
  outY: 100,
  draw(c, u, t, broken) {
    c.fillStyle = '#d7ecef';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 2;
    c.beginPath();
    for (let x = 0; x <= W; x += 30) {
      c.moveTo(x, 0);
      c.lineTo(x, FLOOR);
    }
    for (let y = 18; y < FLOOR; y += 30) {
      c.moveTo(0, y);
      c.lineTo(W, y);
    }
    c.stroke();
    c.fillStyle = '#9fb3b8';
    c.fillRect(0, FLOOR, W, H - FLOOR);
    const level = broken ? 150 : lerp(150, 100, ease(seg(u, 0.12, 0.75)));
    const pouring = u > 0.12 && u < 0.75 && !broken;
    plank(c, 252, 88, 292, 108, '#7d8598');
    // Water, inside the tub.
    c.save();
    c.beginPath();
    c.roundRect(44, 92, 204, 78, [0, 0, 26, 26]);
    c.clip();
    c.fillStyle = '#ffffff';
    c.fillRect(40, 90, 212, 84);
    c.fillStyle = '#7fc4e0';
    c.fillRect(40, level, 212, 100);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 6; i++) ellipse(c, 60 + i * 34 + Math.sin(t * 2 + i) * 5, level + 1, 9, 1.6), c.fill();
    if (pouring) {
      c.fillStyle = '#a8dcf0';
      c.fillRect(62, 84, 6, level - 84);
    }
    c.restore();
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(44, 92, 204, 78, [0, 0, 26, 26]);
    c.stroke();
    c.fillStyle = '#ffffff';
    rounded(c, 36, 86, 220, 8, 4);
    c.fill();
    c.stroke();
    c.fillStyle = '#c9a15a';
    for (const x of [62, 222]) {
      c.beginPath();
      c.arc(x, 174, 5, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    // Tap.
    c.strokeStyle = '#8f98a8';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(36, 78);
    c.lineTo(36, 64);
    c.quadraticCurveTo(36, 56, 50, 56);
    c.lineTo(65, 56);
    c.lineTo(65, 66);
    c.stroke();
    // Duck.
    const dx = lerp(84, 224, ease(seg(u, 0.15, 0.78)));
    const dy = level - 5 + Math.sin(t * 3) * 1.5;
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillStyle = '#ffd23f';
    c.beginPath();
    c.moveTo(dx - 20, dy - 6);
    c.quadraticCurveTo(dx - 26, dy - 16, dx - 16, dy - 12);
    c.quadraticCurveTo(dx, dy - 14, dx + 14, dy - 6);
    c.quadraticCurveTo(dx + 14, dy + 8, dx - 4, dy + 8);
    c.quadraticCurveTo(dx - 22, dy + 8, dx - 20, dy - 6);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(dx + 10, dy - 15, 9, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#f08a1c';
    c.beginPath();
    c.moveTo(dx + 17, dy - 16);
    c.lineTo(dx + 27, dy - 13);
    c.lineTo(dx + 17, dy - 10);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(dx + 12, dy - 17, 1.5, 0, Math.PI * 2);
    c.fill();
    if (!live(u)) return;
    if (u < 0.12) marble(c, ...hop(18, 48, 78, 127, 6, seg(u, 0, 0.12)));
    else if (u < 0.78) marble(c, dx - 6, dy - 18);
    else marble(c, ...along([218, 77, 250, 80, 304, 100], seg(u, 0.78, 1)));
  },
};

const STANDUP = ['Yesterday: marble.', 'Today: marble.', 'Blockers?', 'None.'] as const;
const standup: Stage = {
  id: 'standup',
  name: 'Stand-up meeting',
  from: 'office',
  why: 'Communication. The marble must feel heard.',
  fault: 'It ran over. Somebody is sharing their screen.',
  secs: 4.2,
  parts: 1,
  inY: ROLL,
  outY: ROLL,
  draw(c, u, t, broken) {
    room(c, '#ece7f1');
    // The board.
    c.fillStyle = '#ffffff';
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.fillRect(92, 22, 126, 62);
    c.strokeRect(92, 22, 126, 62);
    c.font = 'bold 7px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#6d7482';
    ['TO DO', 'DOING', 'DONE'].forEach((h, i) => c.fillText(h, 113 + i * 42, 32));
    c.strokeStyle = '#c9ced9';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(134, 26);
    c.lineTo(134, 80);
    c.moveTo(176, 26);
    c.lineTo(176, 80);
    c.stroke();
    const note = (x: number, y: number, colour: string): void => {
      c.fillStyle = colour;
      c.fillRect(x, y, 14, 12);
    };
    for (let i = 0; i < 5; i++) note(98 + (i % 2) * 17, 36 + Math.floor(i / 2) * 15, ['#ffd23f', '#ff9aa2', '#a8e0a0', '#9ad0ff', '#ffd23f'][i] as string);
    note(182 + 4, 38, '#a8e0a0');
    const moved = ease(seg(u, 0.84, 0.92));
    note(lerp(148, 186, moved), lerp(40, 54, moved), '#d8342c');
    // Three elves, one a little behind.
    const who: number = u < 0.12 || u >= 0.88 ? -1 : u < 0.34 ? 0 : u < 0.56 ? 1 : u < 0.74 ? 2 : 3;
    const speaker = who === 3 ? 0 : who;
    elf(c, 150, 150, 0.9, '#2f6f8f', speaker === 1 ? 0.8 : 0);
    elf(c, 92, FLOOR, 1.1, '#2f8f4e', speaker === 0 ? 0.8 : 0);
    elf(c, 212, FLOOR, 1.1, '#b63a3a', speaker === 2 ? 0.8 : 0, -1);
    if (live(u)) marble(c, u < 0.88 ? lerp(18, 152, seg(u, 0, 0.12)) : lerp(152, 304, seg(u, 0.88, 1)), ROLL);
    if (broken) say(c, 212, 100, 'Can everyone see my screen?');
    else if (who >= 0) {
      const i: number = Math.max(0, speaker);
      say(c, [92, 150, 212][i] as number, ([98, 90, 98][i] as number) - Math.abs(Math.sin(t * 5)) * 1.5, STANDUP[who] as string);
    }
  },
};

const blockchain: Stage = {
  id: 'blockchain',
  name: 'Blockchain',
  from: 'internet',
  why: 'It is decentralised. Nobody can tamper with the marble.',
  fault: 'A fork. Two marbles both claim to be the marble.',
  secs: 4.4,
  parts: 5,
  inY: ROLL,
  outY: ROLL,
  draw(c, u, t) {
    room(c, '#f1ecdf');
    const letters = 'BLOCK';
    const top = FLOOR - 30;
    const centre = (i: number): number => 63 + i * 46;
    const confirmed = (i: number): number => seg(u, 0.15 + i * 0.16, 0.22 + i * 0.16);
    // The chain.
    c.strokeStyle = '#6d7686';
    c.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        c.ellipse(centre(i) + 19 + k * 7, FLOOR - 14, 5, 3, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    let count = 0;
    for (let i = 0; i < 5; i++) {
      const done = confirmed(i);
      if (done >= 1) count++;
      const working = done > 0 && done < 1;
      const x = centre(i) - 15 + (working ? Math.sin(t * 60) * 1.5 : 0);
      c.fillStyle = done >= 1 ? '#bfe3b4' : '#e9c98f';
      c.strokeStyle = done >= 1 ? '#2f8f4e' : INK;
      c.lineWidth = done >= 1 ? 2.5 : 1.5;
      c.fillRect(x, top, 30, 30);
      c.strokeRect(x, top, 30, 30);
      c.strokeStyle = 'rgba(0,0,0,0.2)';
      c.lineWidth = 1;
      c.strokeRect(x + 4, top + 4, 22, 22);
      c.fillStyle = ['#d8342c', '#2f6f8f', '#2f8f4e', '#a8792c', '#8f5aa8'][i] as string;
      c.font = 'bold 18px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(letters[i] as string, x + 15, top + 22);
      if (working) {
        c.fillStyle = '#4b5263';
        c.font = '8px ui-monospace, Menlo, monospace';
        c.fillText(`0x${Math.floor(hash(Math.floor(t * 14) + i) * 0xffffff).toString(16).padStart(6, '0')}`, x + 15, top - 24);
      }
    }
    c.fillStyle = INK;
    c.font = 'bold 10px ui-monospace, Menlo, monospace';
    c.textAlign = 'left';
    c.fillText(`confirmations ${count}/5`, 10, 18);
    if (!live(u)) return;
    // The marble waits on each block until it is confirmed, then hops to the next.
    let pos: [number, number] = [lerp(18, 34, seg(u, 0, 0.06)), ROLL];
    for (let i = 0; i < 5; i++) {
      const start = i === 0 ? 0.06 : 0.22 + (i - 1) * 0.16;
      if (u > start) pos = hop(i === 0 ? 34 : centre(i - 1), i === 0 ? ROLL : top - R, centre(i), top - R, 16, seg(u, start, start + 0.08));
    }
    if (u > 0.88) pos = hop(centre(4), top - R, 278, ROLL, 12, seg(u, 0.88, 0.95));
    if (u > 0.95) pos = [lerp(278, 304, seg(u, 0.95, 1)), ROLL];
    marble(c, pos[0], pos[1]);
  },
};

const pelican: Stage = {
  id: 'pelican',
  name: 'Pelican courier',
  from: 'cameo',
  why: 'Yesterday’s pelican needed a job.',
  fault: 'Regression. The wheels are square again.',
  secs: 3.4,
  parts: 4,
  inY: ROLL,
  outY: ROLL,
  draw(c, u, t, broken) {
    const sky = c.createLinearGradient(0, 0, 0, FLOOR);
    sky.addColorStop(0, '#6a7fb5');
    sky.addColorStop(1, '#f3b58a');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, FLOOR);
    // Warszawa, far away.
    c.fillStyle = '#4a4a78';
    for (let i = 0; i < 12; i++) c.fillRect(i * 27 - 6, FLOOR - 28 - hash(i + 3) * 46, 22, 80);
    c.fillRect(196, 78, 34, 90);
    c.fillRect(203, 56, 20, 24);
    c.beginPath();
    c.moveTo(207, 56);
    c.lineTo(213, 22);
    c.lineTo(219, 56);
    c.fill();
    c.fillStyle = '#ffe2a0';
    for (let i = 0; i < 26; i++) c.fillRect(8 + hash(i + 70) * 284, FLOOR - 8 - hash(i + 90) * 50, 2.5, 3);
    c.fillStyle = '#b24a3c';
    c.fillRect(0, FLOOR, W, H - FLOOR);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(0, FLOOR, W, 2);
    const k = ease(seg(u, 0.1, 0.86));
    const px = lerp(56, 236, k);
    const riding = live(u) && u > 0.1 && u < 0.86 && !broken;
    c.save();
    c.translate(px, FLOOR + 1);
    c.scale(0.58, 0.58);
    drawPelican(c, broken ? 0 : 1, { wheel: px / 11, wings: false, flapping: false, t: riding ? t : 0, full: 0 });
    c.restore();
    if (!live(u)) return;
    const beak: [number, number] = [px + 47, FLOOR - 64];
    if (u < 0.1) marble(c, ...hop(18, ROLL, beak[0], beak[1], 30, seg(u, 0, 0.1)));
    else if (u < 0.86) marble(c, beak[0], beak[1] + (broken ? Math.sin(t * 30) * 2 : 0));
    else marble(c, ...hop(beak[0], beak[1], 304, ROLL, 26, seg(u, 0.86, 1)));
  },
};

// The last stage is always the same: the marble presses the button, the glove punches the bear into the sack.
function sackScene(c: Ctx, punch: number): void {
  room(c, '#f4e3da');
  // Santa's sack.
  c.fillStyle = '#b63a3a';
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(236, 124);
  c.quadraticCurveTo(222, 150, 232, FLOOR);
  c.lineTo(292, FLOOR);
  c.quadraticCurveTo(300, 150, 288, 124);
  c.quadraticCurveTo(262, 132, 236, 124);
  c.fill();
  c.stroke();
  c.fillStyle = '#8f2c2c';
  ellipse(c, 262, 125, 26, 5);
  c.fill();
  c.stroke();
  c.fillStyle = '#e9d9b0';
  c.fillRect(250, 144, 14, 12);
  c.strokeRect(250, 144, 14, 12);
  // Shelf.
  c.fillStyle = '#9a6a3c';
  c.fillRect(172, 112, 62, 6);
  c.strokeRect(172, 112, 62, 6);
  c.beginPath();
  c.moveTo(180, 118);
  c.lineTo(180, 134);
  c.lineTo(196, 118);
  c.stroke();
  // The glove on its scissor arm.
  const reach = lerp(0, 58, punch);
  c.fillStyle = '#6d7686';
  c.fillRect(96, 84, 20, 26);
  c.strokeRect(96, 84, 20, 26);
  c.strokeStyle = '#3a3f4c';
  c.lineWidth = 2;
  c.beginPath();
  const n = 4;
  for (let i = 0; i < n; i++) {
    const x0 = 116 + (reach * i) / n + i * 2;
    const x1 = 116 + (reach * (i + 1)) / n + (i + 1) * 2;
    c.moveTo(x0, 90);
    c.lineTo(x1, 104);
    c.moveTo(x0, 104);
    c.lineTo(x1, 90);
  }
  c.stroke();
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.fillStyle = '#d8342c';
  const gx = 126 + reach;
  c.beginPath();
  c.roundRect(gx, 86, 24, 22, 9);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(gx + 7, 86, 5, Math.PI, 0);
  c.fill();
  c.stroke();
  c.fillStyle = '#ffffff';
  c.fillRect(gx - 3, 90, 5, 14);
  c.strokeRect(gx - 3, 90, 5, 14);
}

export const final: Stage = {
  id: 'sack',
  name: 'The actual job',
  from: 'contraption',
  why: 'And then the bear goes in the sack. Simple.',
  fault: '',
  secs: 2.6,
  parts: 3,
  inY: ROLL,
  outY: ROLL,
  draw(c, u) {
    const punch = ease(seg(u, 0.25, 0.38)) - ease(seg(u, 0.45, 0.7));
    sackScene(c, punch);
    // Wire from the button to the glove.
    c.strokeStyle = '#3a3f4c';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(70, FLOOR - 4);
    c.quadraticCurveTo(70, 110, 96, 100);
    c.stroke();
    const pressed = u > 0.2 && u < 1;
    c.fillStyle = '#d8342c';
    c.strokeStyle = INK;
    c.beginPath();
    c.ellipse(70, FLOOR - (pressed ? 4 : 7), 14, pressed ? 4 : 7, 0, Math.PI, 0);
    c.fill();
    c.stroke();
    c.fillStyle = '#3a3f4c';
    c.fillRect(52, FLOOR - 5, 36, 5);
    c.strokeRect(52, FLOOR - 5, 36, 5);
    if (u < 0.38) teddy(c, 204, 112);
    else if (u < 0.62) {
      const k = seg(u, 0.38, 0.62);
      teddy(c, ...hop(204, 112, 262, 150, 34, k), k * 5);
    }
    if (u > 0.8) teddy(c, 204, lerp(-10, 112, ease(seg(u, 0.8, 0.96))));
    if (u > 0.6 && u < 0.95) {
      c.fillStyle = `rgba(28,32,48,${1 - seg(u, 0.75, 0.95)})`;
      c.font = 'bold 15px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('+1', 262, 112 - seg(u, 0.6, 0.95) * 26);
    }
    if (live(u)) marble(c, lerp(18, 70, seg(u, 0, 0.2)), u > 0.2 ? FLOOR - 10 : ROLL - seg(u, 0.14, 0.2) * 3);
  },
};

// Santa's way: an elf picks up the bear and puts it in the sack.
export const byHand: Stage = {
  id: 'by-hand',
  name: 'An elf does it',
  from: 'contraption',
  why: 'Where is the craft in that?',
  fault: '',
  secs: 1.1,
  parts: 0,
  inY: ROLL,
  outY: ROLL,
  draw(c, u) {
    sackScene(c, 0);
    const carry = ease(seg(u, 0.15, 0.6));
    const [bx, by] = hop(204, 112, 262, 140, 22, carry);
    elf(c, lerp(196, 232, carry), FLOOR, 1.25, '#2f8f4e', u > 0.05 && u < 0.7 ? 1 : 0);
    if (u < 0.6) teddy(c, bx, by);
    if (u > 0.75) teddy(c, 204, lerp(-10, 112, ease(seg(u, 0.75, 0.97))));
    if (u > 0.6 && u < 0.97) {
      c.fillStyle = `rgba(28,32,48,${1 - seg(u, 0.8, 0.97)})`;
      c.font = 'bold 15px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('+1', 262, 112 - seg(u, 0.6, 0.97) * 26);
    }
  },
};

// In the order Goldberg adds them.
export const STAGES: readonly Stage[] = [ramp, dominoes, cat, boot, platformer, hamster, loading, candle, office, paddles, ai, duck, standup, blockchain, pelican];
