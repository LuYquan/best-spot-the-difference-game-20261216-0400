// SHUTTER, the fading mechanism. The photo is still developing: every
// 10 seconds one unfound difference fades one step — full, pale, faint,
// then a dashed ghost. Catch it before it ghosts for a bonus; a ghost is
// still findable but pays nothing, and the next difference starts fading.
// Every turn is the same decision: grab the fading one now, or clear a
// static difference first to protect the combo.

export const FADE_STEP_SECONDS = 10;
export const FADE_STAGES = [
  { name: 'CLEAR', alpha: 1 },
  { name: 'PALE', alpha: 0.55 },
  { name: 'FAINT', alpha: 0.3 },
  { name: 'GHOST', alpha: 0.12 },
];
export const FADE_BONUS = [300, 200, 100, 0];

export class Shutter {
  constructor(differences, stepSeconds = FADE_STEP_SECONDS) {
    this.differences = differences;
    this.stepSeconds = stepSeconds;
    this.target = null;      // the difference currently fading
    this.stepTimer = 0;      // seconds spent in the current fade stage
    this.caught = 0;         // caught before ghosting
    this.ghosted = 0;        // let slip to ghost
    this.pickNext();
  }

  pickNext() {
    // Prefer a difference whose prop is visible in the right panel, so the
    // fade itself is something the player can watch happen.
    const open = this.differences.filter((d) => !d.found && !d.ghosted);
    this.target = open.find((d) => d.kind !== 'missing') || open[0] || null;
    this.stepTimer = 0;
    return this.target;
  }

  // 0..1 progress through the current 10-second stage, for the ring.
  get progress() {
    return this.target ? Math.min(1, this.stepTimer / this.stepSeconds) : 0;
  }

  get secondsLeft() {
    return this.target ? Math.max(0, this.stepSeconds - this.stepTimer) : 0;
  }

  // Advance time. Returns 'ghosted' on the tick a difference fully fades.
  tick(dt) {
    if (!this.target || this.target.found) return null;
    this.stepTimer += dt;
    if (this.stepTimer < this.stepSeconds) return null;
    this.stepTimer -= this.stepSeconds;
    this.target.fadeStage += 1;
    if (this.target.fadeStage >= FADE_STAGES.length - 1) {
      this.target.fadeStage = FADE_STAGES.length - 1;
      this.target.ghosted = true;
      this.ghosted += 1;
      const done = this.target;
      this.pickNext();
      return { type: 'ghosted', difference: done };
    }
    return { type: 'faded', difference: this.target, stage: this.target.fadeStage };
  }

  // Called when a difference is found. Returns the fade bonus it earned.
  onFound(difference) {
    let bonus = 0;
    if (difference === this.target && !difference.ghosted) {
      bonus = FADE_BONUS[difference.fadeStage] || 0;
      difference.caughtFading = bonus > 0;
      if (bonus > 0) this.caught += 1;
      this.pickNext();
    } else if (difference.ghosted) {
      difference.caughtFading = false;
    }
    return bonus;
  }
}
