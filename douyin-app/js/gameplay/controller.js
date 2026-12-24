import { PHYSICS } from '../config/game-config.js';

// Incremental perpendicular-vector swipe steering:
// - Supports `inverted` mode (Poison Mushroom: left/right swipe reversed)
// - Supports `iceDrift` mode (Ice Freeze: turning builds slippery angular momentum with inertia!)

export class SwipeSteeringController {
  constructor(screenWidth) {
    this.screenWidth = screenWidth || 375;
    this.reset();
  }

  setScreenWidth(screenWidth) {
    this.screenWidth = Math.max(240, screenWidth || 375);
  }

  reset() {
    this.activeTouchId = null;
    this.lastX = 0;
    this.pendingTurnDelta = 0;
    this.angularVelocity = 0; // Used for icy inertia drift momentum (rad/s)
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

  onTouchMove(id, x, y, speedMode = 'normal', { inverted = false, iceDrift = false } = {}) {
    if (!this.isDragging || (this.activeTouchId !== null && id !== this.activeTouchId)) return;
    const dx = x - this.lastX;
    this.lastX = x;
    this.touchPos = { x, y };

    if (Math.abs(dx) < 0.25) return;
    const sensitivity = speedMode === 'fast'
      ? PHYSICS.SWIPE_SENSITIVITY_FAST
      : PHYSICS.SWIPE_SENSITIVITY_NORMAL;

    // Poison mushroom flips horizontal steering direction
    const effDx = inverted ? -dx : dx;

    // In Three.js right-handed world with chase camera behind +Z heading:
    // +heading turns LEFT on screen; -heading turns RIGHT on screen.
    const deltaRad = -(effDx / this.screenWidth) * sensitivity * Math.PI;
    if (iceDrift) {
      // On ice, swipe impulses inject angular momentum rather than instant crisp angle steps
      this.angularVelocity += deltaRad * 6.2;
      const maxIceRate = (speedMode === 'fast' ? PHYSICS.MAX_TURN_RATE_FAST : PHYSICS.MAX_TURN_RATE_NORMAL) * 1.18;
      this.angularVelocity = Math.max(-maxIceRate, Math.min(maxIceRate, this.angularVelocity));
    } else {
      this.pendingTurnDelta += deltaRad;
    }
    this.swipeVisual = Math.max(-1, Math.min(1, effDx / 18));
  }

  onTouchEnd(id, { iceDrift = false } = {}) {
    if (this.activeTouchId !== null && id !== this.activeTouchId) return;
    this.activeTouchId = null;
    this.isDragging = false;
    this.touchPos = null;
    // On normal sand, lifting finger stops turning promptly; on ice, angular momentum keeps sliding!
    if (!iceDrift) {
      this.pendingTurnDelta *= 0.25;
    }
  }

  consumeHeadingDelta(dt, speedMode = 'normal', { iceDrift = false } = {}) {
    const maxRate = speedMode === 'fast'
      ? PHYSICS.MAX_TURN_RATE_FAST
      : PHYSICS.MAX_TURN_RATE_NORMAL;
    const maxStep = maxRate * dt;

    if (iceDrift) {
      // Convert any lingering normal pending turn into momentum smoothly
      if (Math.abs(this.pendingTurnDelta) > 1e-4) {
        this.angularVelocity += this.pendingTurnDelta * 4.5;
        this.pendingTurnDelta *= 0.5;
      }
      // Slippery low-friction angular damping: keeps curving with inertia after finger stops!
      const step = this.angularVelocity * dt;
      this.angularVelocity *= Math.exp(-dt * 1.35);
      if (Math.abs(this.angularVelocity) < 0.015) this.angularVelocity = 0;

      this.lastFrameTurnRate = dt > 1e-4 ? step / dt : 0;
      this.swipeVisual = Math.max(-1, Math.min(1, -this.angularVelocity / maxRate));
      return step;
    }

    // Decay residual ice momentum quickly once ice expires
    if (Math.abs(this.angularVelocity) > 1e-3) {
      this.angularVelocity *= Math.exp(-dt * 10);
    } else {
      this.angularVelocity = 0;
    }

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
