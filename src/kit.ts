// Shared pieces for the factory stages. Every stage is drawn on a 300 by 200 tile.
import { type Ctx, clamp, ellipse, lerp, rounded } from './util';

export const W = 300;
export const H = 200;
export const FLOOR = 168;
export const R = 7; // the marble
export const ROLL = FLOOR - R; // where the marble's centre is when it rolls on the floor
export const INK = '#1c2030';

// How far through the stretch from a to b the progress u is, 0 to 1.
export const seg = (u: number, a: number, b: number): number => clamp((u - a) / (b - a), 0, 1);
export const ease = (k: number): number => k * k * (3 - 2 * k);

// A point on a line through the given points (x0, y0, x1, y1, ...), by distance.
export function along(p: readonly number[], u: number): [number, number] {
  const n = p.length / 2 - 1;
  const at = (i: number): number => p[i] as number;
  let total = 0;
  const lens: number[] = [];
  for (let i = 0; i < n; i++) {
    const l = Math.hypot(at(i * 2 + 2) - at(i * 2), at(i * 2 + 3) - at(i * 2 + 1));
    lens.push(l);
    total += l;
  }
  let d = clamp(u, 0, 1) * total;
  for (let i = 0; i < n; i++) {
    const l = lens[i] as number;
    if (d <= l || i === n - 1) {
      const k = l > 0 ? Math.min(1, d / l) : 0;
      return [lerp(at(i * 2), at(i * 2 + 2), k), lerp(at(i * 2 + 1), at(i * 2 + 3), k)];
    }
    d -= l;
  }
  return [at(0), at(1)];
}

// A hop from one point to another, h high in the middle.
export const hop = (x0: number, y0: number, x1: number, y1: number, h: number, k: number): [number, number] => [lerp(x0, x1, k), lerp(y0, y1, k) - 4 * h * k * (1 - k)];

export function marble(c: Ctx, x: number, y: number, colour = '#d8342c'): void {
  c.fillStyle = colour;
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(x, y, R, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath();
  c.arc(x - 2.2, y - 2.4, 2, 0, Math.PI * 2);
  c.fill();
}

export function room(c: Ctx, wall = '#f3ead8', floor = '#b98a5c'): void {
  c.fillStyle = wall;
  c.fillRect(0, 0, W, H);
  c.fillStyle = floor;
  c.fillRect(0, FLOOR, W, H - FLOOR);
  c.fillStyle = 'rgba(0,0,0,0.14)';
  c.fillRect(0, FLOOR, W, 3);
  c.strokeStyle = 'rgba(0,0,0,0.12)';
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 30; x < W; x += 62) {
    c.moveTo(x, FLOOR + 3);
    c.lineTo(x - 8, H);
  }
  c.stroke();
}

export function plank(c: Ctx, x0: number, y0: number, x1: number, y1: number, colour = '#9a6a3c'): void {
  c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.strokeStyle = colour;
  c.lineWidth = 5;
  c.stroke();
}

// The pipe stubs the marble arrives and leaves through.
export function tube(c: Ctx, y: number, right: boolean): void {
  const x = right ? W - 20 : 0;
  c.fillStyle = '#8f98a8';
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.fillRect(x, y - 11, 20, 22);
  c.strokeRect(x, y - 11, 20, 22);
  c.fillStyle = '#6d7686';
  c.fillRect(right ? x - 3 : 17, y - 13, 6, 26);
  c.strokeRect(right ? x - 3 : 17, y - 13, 6, 26);
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.fillRect(right ? x + 4 : 1, y - 8, 12, 3);
}

export function teddy(c: Ctx, x: number, y: number, rot = 0, s = 1): void {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.fillStyle = '#a8703d';
  for (const sx of [-1, 1]) {
    ellipse(c, sx * 9, -3, 5, 4, sx * 0.4);
    c.fill();
    c.stroke();
    ellipse(c, sx * 10, -16, 4, 5, sx * -0.5);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(sx * 7, -32, 4, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  ellipse(c, 0, -13, 9, 10);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(0, -27, 8, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#e2c39a';
  ellipse(c, 0, -12, 5, 6);
  c.fill();
  ellipse(c, 0, -24.5, 4, 3);
  c.fill();
  c.fillStyle = INK;
  c.beginPath();
  c.arc(-3, -29, 1.1, 0, Math.PI * 2);
  c.arc(3, -29, 1.1, 0, Math.PI * 2);
  c.arc(0, -25.5, 1.3, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#d8342c';
  c.beginPath();
  c.moveTo(0, -20);
  c.lineTo(-6, -23);
  c.lineTo(-6, -17);
  c.closePath();
  c.moveTo(0, -20);
  c.lineTo(6, -23);
  c.lineTo(6, -17);
  c.closePath();
  c.fill();
  c.restore();
}

// A small elf, drawn from the feet. arm: how far the near arm is raised, 0 to 1.
export function elf(c: Ctx, x: number, y: number, s: number, tunic: string, arm = 0, facing = 1): void {
  c.save();
  c.translate(x, y);
  c.scale(s * facing, s);
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.lineCap = 'round';
  c.fillStyle = INK;
  ellipse(c, -4, -2, 5, 2.5);
  c.fill();
  ellipse(c, 5, -2, 5, 2.5);
  c.fill();
  c.fillStyle = '#e9d9b0';
  c.fillRect(-6, -14, 4, 12);
  c.fillRect(2, -14, 4, 12);
  c.fillStyle = tunic;
  c.beginPath();
  c.moveTo(-8, -32);
  c.lineTo(8, -32);
  c.lineTo(11, -12);
  c.lineTo(-11, -12);
  c.closePath();
  c.fill();
  c.stroke();
  c.strokeStyle = tunic;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(7, -29);
  c.lineTo(14, lerp(-18, -36, arm));
  c.stroke();
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  c.fillStyle = '#f0c9a8';
  c.beginPath();
  c.arc(14.5, lerp(-17, -37, arm), 2.5, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(-7, -42);
  c.lineTo(-14, -45);
  c.lineTo(-8, -38);
  c.closePath();
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(0, -40, 8, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = tunic;
  c.beginPath();
  c.moveTo(-9, -43);
  c.quadraticCurveTo(0, -54, 9, -43);
  c.quadraticCurveTo(4, -66, -8, -60);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(-9, -60, 3, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  c.beginPath();
  c.arc(3, -40, 1.2, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(4, -36.5, 2.2, 0.2, Math.PI * 0.8);
  c.stroke();
  c.restore();
}

// A small speech bubble with its tail pointing down at (x, y).
export function say(c: Ctx, x: number, y: number, text: string): void {
  c.font = 'bold 10px system-ui, sans-serif';
  const w = c.measureText(text).width + 12;
  const left = clamp(x - w / 2, 3, W - w - 3);
  c.fillStyle = '#ffffff';
  c.strokeStyle = INK;
  c.lineWidth = 1.5;
  rounded(c, left, y - 26, w, 18, 6);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(x - 4, y - 8.5);
  c.lineTo(x, y);
  c.lineTo(x + 4, y - 8.5);
  c.fill();
  c.beginPath();
  c.moveTo(x - 4, y - 8);
  c.lineTo(x, y);
  c.lineTo(x + 4, y - 8);
  c.stroke();
  c.fillStyle = INK;
  c.textAlign = 'left';
  c.fillText(text, left + 6, y - 13.5);
}
