// Goldberg's toy factory. The job is to put one teddy bear in the sack. A slider decides how many stages a marble
// has to pass through before that happens. The engine below runs the marble down the line, one stage at a time.
import './style.css';
import * as audio from './audio';
import { H, W, tube } from './kit';
import { bandOf, drawGoldberg, drawSanta } from './people';
import { STAGES, type Stage, byHand, final } from './stages';
import { type Ctx, clamp } from './util';

const el = <T extends HTMLElement>(id: string): T => {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`Missing #${id} in index.html`);
  return found as T;
};
const params = new URLSearchParams(location.search);
const SPEED = clamp(Number(params.get('speed') ?? 1) || 1, 0.25, 20);
const FREEZE = params.has('freeze') ? clamp(Number(params.get('freeze')), 0, 1) : -1; // every stage held at one moment, for checking

interface Tile {
  stage: Stage;
  li: HTMLLIElement;
  ctx: Ctx;
}

// ---- State.
let deck: Stage[] = [...STAGES]; // the order Goldberg adds stages in
let level = clamp(Number(params.get('level') ?? 7) || 0, 0, STAGES.length);
let line: Stage[] = [];
let tiles: Tile[] = [];
let at = 0; // the stage the marble is in
let u = 0; // how far through it
let rest = 0; // the pause between one bear and the next marble
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let now = 0;
let bears = 0;
let remarks = 0;

const levelInput = el<HTMLInputElement>('level');
const says = { santa: el('santa-says'), goldberg: el('goldberg-says') };
const faces = { santa: el<HTMLCanvasElement>('santa').getContext('2d') as Ctx, goldberg: el<HTMLCanvasElement>('goldberg').getContext('2d') as Ctx };
faces.santa.scale(2, 2);
faces.goldberg.scale(2, 2);

function talk(santa: string, goldberg: string): void {
  says.santa.textContent = santa;
  says.goldberg.textContent = goldberg;
}

const cycleSecs = (): number => line.reduce((sum, s) => sum + s.secs, 0) + (line.length > 1 ? 0.5 : 0.3);

// The first star on Wigilia: 24 December, about four in the afternoon.
function secondsToWigilia(): number {
  const today = new Date();
  let star = new Date(today.getFullYear(), 11, 24, 16, 0, 0);
  if (star.getTime() <= today.getTime()) star = new Date(today.getFullYear() + 1, 11, 24, 16, 0, 0);
  return (star.getTime() - today.getTime()) / 1000;
}
const byWigilia = (): string => Math.floor(secondsToWigilia() / cycleSecs()).toLocaleString('en-US');

function stats(): void {
  el('s-stages').textContent = String(line.length);
  el('s-secs').textContent = cycleSecs().toFixed(1);
  el('s-parts').textContent = String(line.reduce((sum, s) => sum + s.parts, 0));
  el('s-bears').textContent = String(bears);
  el('s-rate').textContent = byWigilia();
}

// ---- Building the line.
function build(): void {
  line = level === 0 ? [byHand] : [...deck.slice(0, level), final];
  const list = el('factory');
  list.textContent = '';
  tiles = line.map((stage, i) => {
    const li = document.createElement('li');
    li.className = 'tile';
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Stage ${i + 1}: ${stage.name}`);
    const ctx = canvas.getContext('2d') as Ctx;
    const cap = document.createElement('div');
    cap.className = 'cap';
    const top = document.createElement('div');
    top.className = 'top';
    const no = document.createElement('span');
    no.className = 'no';
    no.textContent = String(i + 1);
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = stage.name;
    const why = document.createElement('q');
    why.textContent = stage.why;
    top.append(no, name);
    cap.append(top, why);
    li.append(canvas, cap);
    list.append(li);
    return { stage, li, ctx };
  });
  const band = bandOf(level);
  el('level-name').textContent = `${level}: ${band.name}`;
  levelInput.setAttribute('aria-valuetext', `${level} of ${STAGES.length}: ${band.name}`);
  drawSanta(faces.santa, level / STAGES.length);
  drawGoldberg(faces.goldberg, level / STAGES.length);
  talk(band.santa, band.goldberg);
  rest = 0;
  enter(0);
  stats();
}

function enter(i: number): void {
  at = i;
  u = 0;
  tiles.forEach((t, k) => t.li.classList.toggle('active', k === i));
  if (i > 0) audio.handOff(i);
  if (el<HTMLInputElement>('follow').checked) (tiles[i] as Tile).li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

const GOLDBERG_PROUD = ['Flawless.', 'Every bear is punched individually.', 'We could add a second marble.', 'Listen to it. It purrs.'] as const;

function bearDone(): void {
  bears++;
  stats();
  audio.bear();
  if (line.length === 1) return;
  const secs = cycleSecs().toFixed(0);
  const today = new Date();
  const mikolajki = today.getMonth() === 11 && today.getDate() === 6;
  const santa = [
    `One bear. ${secs} seconds.`,
    `At this rate: ${byWigilia()} bears by Wigilia. I need about two billion.`,
    'The elves did this by hand. While singing.',
    mikolajki ? 'Today is Mikołajki. Half of these were due this morning.' : 'The sleigh leaves on the 24th. With or without the marble.',
  ];
  talk(santa[remarks % santa.length] as string, GOLDBERG_PROUD[remarks % GOLDBERG_PROUD.length] as string);
  remarks++;
}

// ---- Running it.
function step(dt: number): void {
  now += dt;
  if (paused || FREEZE >= 0) return;
  if (rest > 0) {
    rest -= dt;
    if (rest <= 0) enter(0);
    return;
  }
  u += (dt * SPEED) / (line[at] as Stage).secs;
  if (u < 1) return;
  if (at < line.length - 1) enter(at + 1);
  else {
    u = 1;
    rest = line.length > 1 ? 0.5 : 0.3;
    bearDone();
  }
}

function draw(): void {
  tiles.forEach((tile, i) => {
    const c = tile.ctx;
    const progress = FREEZE >= 0 ? FREEZE : i < at ? 1 : i === at ? u : 0;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'butt';
    tile.stage.draw(c, progress, now);
    c.restore();
    if (line.length > 1) {
      tube(c, tile.stage.inY, false);
      if (i < line.length - 1) tube(c, tile.stage.outY, true);
    }
  });
}

// ---- Controls.
levelInput.value = String(level);
levelInput.addEventListener('input', () => {
  level = clamp(Number(levelInput.value), 0, STAGES.length);
  build();
});
el('shuffle').addEventListener('click', () => {
  for (let i = deck.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[k]] = [deck[k] as Stage, deck[i] as Stage];
  }
  deck = [...deck];
  build();
  talk('It is the same machine. In a different order.', 'I moved a few things. It is much better now.');
});
const pauseButton = el<HTMLButtonElement>('pause');
const showPause = (): void => {
  pauseButton.textContent = paused ? 'Run' : 'Pause';
  pauseButton.setAttribute('aria-pressed', String(paused));
};
pauseButton.addEventListener('click', () => {
  paused = !paused;
  showPause();
});
const soundButton = el<HTMLButtonElement>('sound');
soundButton.addEventListener('click', () => {
  const on = soundButton.getAttribute('aria-pressed') !== 'true';
  soundButton.setAttribute('aria-pressed', String(on));
  soundButton.textContent = `Sound: ${on ? 'on' : 'off'}`;
  audio.setOn(on);
});

// ---- Go.
showPause();
build();
let last = performance.now();
function frame(time: number): void {
  const dt = Math.min(0.05, (time - last) / 1000);
  last = time;
  step(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the scripted test.
Object.assign(window, { __factory: { state: () => ({ level, at, u: Number(u.toFixed(2)), bears, stages: line.map((s) => s.id) }) } });
