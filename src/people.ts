// Santa and his friend Goldberg, and what they say to each other. Portraits are drawn on 88 by 88.
import { INK } from './kit';
import { type Ctx, ellipse, lerp, rounded } from './util';

// mood: 0 content, 1 at the end of his patience.
export function drawSanta(c: Ctx, mood: number): void {
  c.clearRect(0, 0, 88, 88);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = 2;
  // Coat.
  c.fillStyle = '#c8202f';
  rounded(c, 12, 66, 64, 30, 12);
  c.fill();
  c.stroke();
  // Face.
  c.fillStyle = lerp(0, 1, mood) > 0.6 ? '#f2b49a' : '#f6c9a8';
  c.beginPath();
  c.arc(44, 44, 21, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // Beard.
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(22, 44);
  c.quadraticCurveTo(18, 70, 34, 80);
  c.quadraticCurveTo(44, 88, 54, 80);
  c.quadraticCurveTo(70, 70, 66, 44);
  c.quadraticCurveTo(58, 58, 44, 56);
  c.quadraticCurveTo(30, 58, 22, 44);
  c.fill();
  c.stroke();
  // Mouth: a smile that turns over.
  c.beginPath();
  c.moveTo(38, 64);
  c.quadraticCurveTo(44, lerp(70, 59, mood), 50, 64);
  c.stroke();
  // Moustache.
  c.beginPath();
  c.moveTo(44, 53);
  c.quadraticCurveTo(34, 50, 28, 57);
  c.quadraticCurveTo(38, 62, 44, 56);
  c.quadraticCurveTo(50, 62, 60, 57);
  c.quadraticCurveTo(54, 50, 44, 53);
  c.fill();
  c.stroke();
  c.fillStyle = '#e88a7a';
  c.beginPath();
  c.arc(44, 49, 4.5, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // Eyes and brows.
  c.fillStyle = INK;
  for (const sx of [-1, 1]) {
    c.beginPath();
    c.arc(44 + sx * 9, 41, 2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(44 + sx * 4, lerp(33, 37, mood));
    c.lineTo(44 + sx * 15, lerp(34, 31, mood));
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.lineWidth = 2;
  // Hat.
  c.fillStyle = '#c8202f';
  c.beginPath();
  c.moveTo(22, 28);
  c.quadraticCurveTo(30, 2, 56, 8);
  c.quadraticCurveTo(76, 12, 78, 34);
  c.quadraticCurveTo(68, 20, 64, 28);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffffff';
  rounded(c, 18, 24, 52, 10, 5);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(78, 36, 6, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}

// glee: 0 polite, 1 delighted with himself.
export function drawGoldberg(c: Ctx, glee: number): void {
  c.clearRect(0, 0, 88, 88);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = INK;
  c.lineWidth = 2;
  // Lab coat and bow tie.
  c.fillStyle = '#f4f6f9';
  rounded(c, 12, 68, 64, 30, 12);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(32, 70);
  c.lineTo(44, 84);
  c.lineTo(56, 70);
  c.stroke();
  // Hair, out to both sides.
  c.fillStyle = '#c9ced9';
  for (const sx of [-1, 1]) {
    c.beginPath();
    c.moveTo(44 + sx * 14, 30);
    c.lineTo(44 + sx * 30, 18);
    c.lineTo(44 + sx * 28, 30);
    c.lineTo(44 + sx * 38, 30);
    c.lineTo(44 + sx * 30, 40);
    c.lineTo(44 + sx * 38, 48);
    c.lineTo(44 + sx * 26, 50);
    c.lineTo(44 + sx * 18, 54);
    c.closePath();
    c.fill();
    c.stroke();
  }
  c.fillStyle = '#f2cfae';
  c.beginPath();
  c.arc(44, 46, 20, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // Goggles pushed up on the forehead.
  c.strokeStyle = '#6b4127';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(25, 34);
  c.lineTo(63, 34);
  c.stroke();
  c.strokeStyle = INK;
  c.lineWidth = 2;
  for (const sx of [-1, 1]) {
    c.fillStyle = '#9fd0e6';
    c.beginPath();
    c.arc(44 + sx * 8, 32, 6.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath();
    c.arc(44 + sx * 8 - 2, 30, 2, 0, Math.PI * 2);
    c.fill();
  }
  // Eyes, wide.
  for (const sx of [-1, 1]) {
    c.fillStyle = '#ffffff';
    ellipse(c, 44 + sx * 8, 46, 4.5, lerp(4, 5.5, glee));
    c.fill();
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(44 + sx * 8, 46.5, 1.8, 0, Math.PI * 2);
    c.fill();
  }
  // Grin under a moustache.
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(34, 59);
  c.quadraticCurveTo(44, lerp(63, 72, glee), 54, 59);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#aab1bf';
  c.beginPath();
  c.moveTo(44, 54);
  c.quadraticCurveTo(34, 51, 27, 58);
  c.quadraticCurveTo(38, 62, 44, 57);
  c.quadraticCurveTo(50, 62, 61, 58);
  c.quadraticCurveTo(54, 51, 44, 54);
  c.fill();
  c.stroke();
  c.fillStyle = '#f2cfae';
  c.beginPath();
  c.arc(44, 52, 3.5, 0, Math.PI);
  c.stroke();
  c.fillStyle = '#d8342c';
  c.beginPath();
  c.moveTo(44, 72);
  c.lineTo(34, 67);
  c.lineTo(34, 77);
  c.closePath();
  c.moveTo(44, 72);
  c.lineTo(54, 67);
  c.lineTo(54, 77);
  c.closePath();
  c.fill();
  c.stroke();
}

export interface Band {
  upTo: number; // the highest level this band covers
  name: string;
  santa: string;
  goldberg: string;
}

export const BANDS: readonly Band[] = [
  { upTo: 0, name: 'not at all', santa: 'An elf puts the bear in the sack. That is the whole job.', goldberg: 'And where is the engineering in that?' },
  { upTo: 3, name: 'a prototype', santa: 'Fine. It is charming. And it still works.', goldberg: 'It is only a prototype. Wait.' },
  { upTo: 7, name: 'engineered', santa: 'Why is there a cat in my factory?', goldberg: 'The cat is load-bearing. Do not remove the cat.' },
  { upTo: 11, name: 'enterprise', santa: 'The bear used to take one second.', goldberg: 'Yes, but now it is stamped and installed.' },
  { upTo: 14, name: 'Goldberg', santa: 'There is a meeting. Inside the machine.', goldberg: 'It is a short meeting.' },
  { upTo: 15, name: 'Goldberg, unsupervised', santa: 'I am calling the elves back.', goldberg: 'Now it is finished. Unless… a second cat?' },
];

export const bandOf = (level: number): Band => BANDS.find((b) => level <= b.upTo) ?? (BANDS[BANDS.length - 1] as Band);
