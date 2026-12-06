// Small synthesised sounds. Off until the button is pressed.
let ac: AudioContext | null = null;
let on = false;

export function setOn(value: boolean): void {
  on = value;
  if (!on) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
  } catch {
    ac = null;
  }
}

function tone(type: OscillatorType, from: number, to: number, dur: number, vol: number, delay = 0): void {
  if (!on || ac === null) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const handOff = (n: number): void => tone('triangle', 420 + n * 40, 520 + n * 40, 0.08, 0.12);
export const bear = (): void => {
  [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.16, 0.14, i * 0.08));
};
export const incident = (): void => {
  tone('sawtooth', 220, 110, 0.35, 0.12);
  tone('sawtooth', 233, 116, 0.35, 0.12, 0.05);
};
export const fixed = (): void => {
  tone('square', 440, 880, 0.1, 0.08);
};
