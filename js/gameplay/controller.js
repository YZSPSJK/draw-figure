import { PHYSICS } from '../config/game-config';

// Incremental perpendicular-vector swipe steering:
// Because the chase camera locks behind the tail (forward = screen up),
// left/right perpendicular vectors to the trajectory map to horizontal screen left/right.
// Moving finger left/right turns the heading proportionally; stopping finger drives straight.

export class SwipeSteeringController {
  constructor(screenWidth) {
    this.screenWidth = screenWidth || 375;
    this.reset();
  }

  reset() {
    this.activeTouchId = null;
    this.lastX = 0;
    this.pendingTurnDelta = 0;
    this.lastFrameTurnRate = 0;
    this.swipeVisual = 0; // -1..1 visual cue for HUD
    this.touchPos = null;
    this.isDragging = false;
  }

  onTouchStart(id, x, y) {
    this.activeTouchId = id;
    this.lastX = x;
    this.isDragging = true;
    this.touchPos = { x, y };
  }

  onTouchMove(id, x, y, speedMode = 'normal') {
    if (!this.isDragging || (this.activeTouchId !== null && id !== this.activeTouchId)) return;
    const dx = x - this.lastX;
    this.lastX = x;
    this.touchPos = { x, y };

    if (Math.abs(dx) < 0.25) return;
    const sensitivity = speedMode === 'fast'
      ? PHYSICS.SWIPE_SENSITIVITY_FAST
      : PHYSICS.SWIPE_SENSITIVITY_NORMAL;

    // In Three.js right-handed world with chase camera behind +Z heading:
    // +heading turns LEFT on screen; -heading turns RIGHT on screen.
    const deltaRad = -(dx / this.screenWidth) * sensitivity * Math.PI;
    this.pendingTurnDelta += deltaRad;
    this.swipeVisual = Math.max(-1, Math.min(1, dx / 18));
  }

  onTouchEnd(id) {
    if (this.activeTouchId !== null && id !== this.activeTouchId) return;
    this.activeTouchId = null;
    this.isDragging = false;
    this.touchPos = null;
    // Gently damp residual pending turn on lift so car holds straight immediately
    this.pendingTurnDelta *= 0.25;
  }

  consumeHeadingDelta(dt, speedMode = 'normal') {
    const maxRate = speedMode === 'fast'
      ? PHYSICS.MAX_TURN_RATE_FAST
      : PHYSICS.MAX_TURN_RATE_NORMAL;
    const maxStep = maxRate * dt;

    let step = this.pendingTurnDelta * Math.min(1, dt * PHYSICS.SWIPE_SMOOTHING);
    if (step > maxStep) step = maxStep;
    if (step < -maxStep) step = -maxStep;

    this.pendingTurnDelta -= step;
    if (Math.abs(this.pendingTurnDelta) < 1e-4) {
      this.pendingTurnDelta = 0;
    }

    this.lastFrameTurnRate = dt > 1e-4 ? step / dt : 0;
    this.swipeVisual *= Math.exp(-dt * 10);
    return step;
  }
}
