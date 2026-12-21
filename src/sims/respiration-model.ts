// Relative fluxes for one patch of membrane, with fuel, oxygen and ADP in excess.
// The first round keeps the ideal membrane. The challenge adds a small, linear
// leak and a minimum gradient for synthesis. Neither round models reverse rotation.
// The coefficients illustrate respiratory control, not measurements in a tissue.
const sealed = { pump: 2, rotor: 0.6, leak: 0, threshold: 0 };
const leaky = { pump: 2.1, rotor: 1.2, leak: 0.1, threshold: 0.375 };

export const dt = 1 / 60;
export const sampleTicks = 4;
const samples = 271;

/** Integrate the membrane's proton balance and keep two rates on one clock. */
export class Respiration {
  private readonly rates;
  private readonly start;
  gradient: number;
  pumping = true;
  locked = false;
  bypass = 0;

  ticks = 0;
  pumpTurns = 0;
  turbineTurns = 0;
  bypassTurns = 0;
  leakTurns = 0;
  readonly oxygenTrace = new Float32Array(samples).fill(1);
  readonly atpTrace = new Float32Array(samples).fill(1);
  head = 0;

  constructor(readonly challenge: boolean) {
    this.rates = challenge ? leaky : sealed;
    const { pump, rotor, leak, threshold } = this.rates;
    // At the start, outward and inward currents balance.
    this.gradient = this.start = (pump + rotor * threshold) / (pump + rotor + leak);
  }

  private pump(g: number) {
    return this.pumping ? this.rates.pump * (1 - g) : 0;
  }

  private turbine(g: number) {
    return this.locked ? 0 : this.rates.rotor * Math.max(0, g - this.rates.threshold);
  }

  private balance(g: number) {
    return this.pump(g) - this.turbine(g) - (this.rates.leak + this.bypass) * g;
  }

  get oxygen() {
    return this.pump(this.gradient) / (this.rates.pump * (1 - this.start));
  }

  get atp() {
    return this.turbine(this.gradient) / (this.rates.rotor * (this.start - this.rates.threshold));
  }

  get heat() {
    return this.bypass * this.gradient * this.gradient;
  }

  // Don't award a match as the curve passes through the target on the way up.
  get matched() {
    return this.locked && Math.abs(this.oxygen - 1) < 0.005 && Math.abs(this.balance(this.gradient)) < 0.0008;
  }

  /** A midpoint step. The same four currents drive the drawing and the gradient. */
  advance() {
    const g = this.gradient + 0.5 * dt * 0.58 * this.balance(this.gradient);
    this.pumpTurns += 2 * dt * this.pump(g);
    this.turbineTurns += 2 * dt * this.turbine(g);
    this.bypassTurns += 2 * dt * this.bypass * g;
    this.leakTurns += 2 * dt * this.rates.leak * g;
    this.gradient += dt * 0.58 * this.balance(g);
    if (++this.ticks % sampleTicks !== 0) return;
    this.head = (this.head + 1) % samples;
    this.oxygenTrace[this.head] = this.oxygen;
    this.atpTrace[this.head] = this.atp;
  }
}
