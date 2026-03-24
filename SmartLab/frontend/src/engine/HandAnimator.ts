
/* ───────────────────────────────────────────────────────
   Smart Lab – Hand Animator
   Realistic human hand overlay system for the lab canvas.
   Draws skin-toned hands that pick up, carry, and place
   materials with natural tween-based motion.
   ─────────────────────────────────────────────────────── */

// ── Keyframe for hand position / state ───────────────
export interface HandKeyframe {
  x: number;
  y: number;
  rotation: number;     // radians
  grip: number;         // 0 = open, 1 = fully closed
  scale: number;        // 1 = normal size
  duration: number;     // ms for THIS keyframe → next
  easing: 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
}

export interface HandAnimation {
  id: string;
  keyframes: HandKeyframe[];
  /** Which hand(s): 'left' | 'right' | 'both' */
  hand: 'left' | 'right' | 'both';
  /** Frame index at which the state mutation should fire */
  mutateAtFrame: number;
  /** Callback to execute at mutateAtFrame */
  onMutate?: () => void;
  /** Callback when animation completes fully */
  onComplete?: () => void;
  /** Item being carried (for drawing between the hands) */
  carryItem?: string; // 'lemon' | 'zinc-nail' | 'copper-wire' | 'led' | 'wire-clip' | 'knife'
}

// ── Easing functions ─────────────────────────────────
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}
function easeIn(t: number): number { return t * t; }
function easeOut(t: number): number { return t * (2 - t); }
function linear(t: number): number { return t; }

function getEasing(name: string): (t: number) => number {
  switch (name) {
    case 'ease-in': return easeIn;
    case 'ease-out': return easeOut;
    case 'ease-in-out': return easeInOut;
    default: return linear;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// ── Active animation state ───────────────────────────
interface ActiveAnim {
  anim: HandAnimation;
  startTime: number;
  currentFrame: number;
  frameStartTime: number;
  mutated: boolean;
  done: boolean;
}

// ── Interpolated hand pose for rendering ─────────────
export interface HandPose {
  x: number;
  y: number;
  rotation: number;
  grip: number;
  scale: number;
}

// ── Main Animator ────────────────────────────────────
export class HandAnimator {
  private queue: HandAnimation[] = [];
  private active: ActiveAnim | null = null;
  private _busy = false;

  get busy(): boolean { return this._busy; }

  /** Queue an animation. If nothing is playing, start immediately. */
  play(anim: HandAnimation): Promise<void> {
    return new Promise<void>((resolve) => {
      const wrapped: HandAnimation = {
        ...anim,
        onComplete: () => {
          anim.onComplete?.();
          resolve();
        },
      };
      this.queue.push(wrapped);
      if (!this.active) this.startNext();
    });
  }

  /** Call every frame from requestAnimationFrame */
  update(now: number): { left: HandPose | null; right: HandPose | null; carryItem?: string } {
    if (!this.active) return { left: null, right: null };

    const a = this.active;
    const kf = a.anim.keyframes;
    const from = kf[a.currentFrame];
    const to = kf[a.currentFrame + 1];

    if (!to) {
      // Last frame reached
      this.finish();
      return { left: null, right: null };
    }

    const elapsed = now - a.frameStartTime;
    const raw = Math.min(elapsed / from.duration, 1);
    const t = getEasing(from.easing)(raw);

    const pose: HandPose = {
      x: lerp(from.x, to.x, t),
      y: lerp(from.y, to.y, t),
      rotation: lerp(from.rotation, to.rotation, t),
      grip: lerp(from.grip, to.grip, t),
      scale: lerp(from.scale, to.scale, t),
    };

    // Fire mutation at the right frame
    if (!a.mutated && a.currentFrame >= a.anim.mutateAtFrame) {
      a.anim.onMutate?.();
      a.mutated = true;
    }

    // Advance to next keyframe?
    if (raw >= 1) {
      a.currentFrame++;
      a.frameStartTime = now;
      if (a.currentFrame >= kf.length - 1) {
        this.finish();
        return { left: null, right: null };
      }
    }

    const leftPose = (a.anim.hand === 'left' || a.anim.hand === 'both') ? pose : null;
    const rightPose = (a.anim.hand === 'right' || a.anim.hand === 'both')
      ? { ...pose, x: pose.x + 60, rotation: -pose.rotation }
      : null;

    return { left: leftPose, right: rightPose, carryItem: a.anim.carryItem };
  }

  private startNext() {
    if (this.queue.length === 0) {
      this.active = null;
      this._busy = false;
      return;
    }
    const anim = this.queue.shift()!;
    this._busy = true;
    this.active = {
      anim,
      startTime: performance.now(),
      currentFrame: 0,
      frameStartTime: performance.now(),
      mutated: false,
      done: false,
    };
  }

  private finish() {
    const a = this.active;
    if (a) {
      if (!a.mutated) a.anim.onMutate?.();
      a.anim.onComplete?.();
    }
    this.active = null;
    this._busy = false;
    this.startNext();
  }
}

// ── VR-Style Hand Drawing on Canvas ──────────────────

export function drawHand(
  ctx: CanvasRenderingContext2D,
  pose: HandPose,
  side: 'left' | 'right',
) {
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.scale(pose.scale, pose.scale);
  if (side === 'right') ctx.scale(-1, 1);
  ctx.rotate(pose.rotation);

  const grip = pose.grip;

  // ── VR color palette ─────────────────────
  const vrCore     = 'rgba(30,180,220,0.55)';
  const vrEdge     = 'rgba(0,220,255,0.85)';
  const vrInner    = 'rgba(60,200,240,0.35)';
  const vrHighlight= 'rgba(180,240,255,0.45)';
  const vrJoint    = 'rgba(0,180,255,0.6)';

  // ── Finger layout (shared for base fill + detail pass) ──
  const fingerDefs = [
    { x: -18, y: -4, len: 55, restAngle: -0.10, w: 12 },
    { x: -6,  y: -7, len: 60, restAngle: -0.03, w: 13 },
    { x: 6,   y: -6, len: 56, restAngle:  0.03, w: 12 },
    { x: 17,  y: -3, len: 46, restAngle:  0.14, w: 10 },
  ];

  // ═══════════════════════════════════════════
  //  PASS 1 – Unified silhouette fill (no gaps)
  //  Draw one big merged shape: wrist + palm + finger stubs + thumb stub
  //  This is the opaque "body" that hides all seams.
  // ═══════════════════════════════════════════
  ctx.save();
  ctx.shadowColor = 'rgba(0,180,255,0.5)';
  ctx.shadowBlur = 22;

  // -- Fill the wrist extended into palm --
  ctx.beginPath();
  ctx.moveTo(-24, 105);
  ctx.bezierCurveTo(-26, 88, -28, 68, -30, 50);
  ctx.bezierCurveTo(-34, 30, -34, 10, -30, -2);
  ctx.bezierCurveTo(-20, -8, -10, -10, 0, -10);
  ctx.bezierCurveTo(10, -10, 20, -8, 30, -2);
  ctx.bezierCurveTo(34, 10, 34, 30, 30, 50);
  ctx.bezierCurveTo(28, 68, 26, 88, 24, 105);
  ctx.closePath();

  const baseFill = ctx.createLinearGradient(0, -10, 0, 105);
  baseFill.addColorStop(0, 'rgba(40,190,235,0.5)');
  baseFill.addColorStop(0.5, vrCore);
  baseFill.addColorStop(1, 'rgba(20,140,190,0.35)');
  ctx.fillStyle = baseFill;
  ctx.fill();
  ctx.shadowBlur = 0;

  // -- Fill finger stubs into the palm area to seal gaps --
  for (const f of fingerDefs) {
    const curl = f.restAngle + grip * (1.0 + Math.abs(f.restAngle) * 0.3);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(curl);
    const hw = f.w / 2;
    // Overlap base extends 12px INTO the palm
    ctx.beginPath();
    ctx.moveTo(-hw - 3, 12);
    ctx.lineTo(-hw, -f.len + hw);
    ctx.arc(0, -f.len + hw, hw, Math.PI, 0);
    ctx.lineTo(hw + 3, 12);
    ctx.closePath();
    ctx.fillStyle = vrCore;
    ctx.fill();
    ctx.restore();
  }

  // -- Fill thumb stub --
  {
    const thumbCurl = -0.5 + grip * 1.1;
    ctx.save();
    ctx.translate(-30, 28);
    ctx.rotate(thumbCurl);
    ctx.beginPath();
    ctx.moveTo(-11, 12);
    ctx.lineTo(-8, -34);
    ctx.arc(0, -34, 8, Math.PI, 0);
    ctx.lineTo(11, 12);
    ctx.closePath();
    ctx.fillStyle = vrCore;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // ═══════════════════════════════════════════
  //  PASS 2 – Detail layers (drawn on top)
  // ═══════════════════════════════════════════

  // ────────────── WRIST DETAILS ────────────
  ctx.save();
  ctx.strokeStyle = vrEdge;
  ctx.lineWidth = 1.2;
  // Only stroke the outer contour of the wrist (bottom half)
  ctx.beginPath();
  ctx.moveTo(-24, 58);
  ctx.bezierCurveTo(-26, 72, -25, 90, -24, 105);
  ctx.lineTo(24, 105);
  ctx.bezierCurveTo(25, 90, 26, 72, 24, 58);
  ctx.stroke();

  // Center ridge line
  ctx.strokeStyle = 'rgba(100,220,255,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(0, 100);
  ctx.stroke();

  // Wrist separation line (tech panel seam)
  ctx.strokeStyle = 'rgba(0,220,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-25, 58);
  ctx.bezierCurveTo(-10, 55, 10, 55, 25, 58);
  ctx.stroke();
  ctx.restore();

  // ────────────── PALM DETAILS ─────────────
  // Palm highlight overlay
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.bezierCurveTo(-32, 14, -32, 34, -26, 55);
  ctx.bezierCurveTo(-18, 58, 18, 58, 26, 55);
  ctx.bezierCurveTo(32, 34, 32, 14, 28, 0);
  ctx.bezierCurveTo(18, -6, -18, -6, -28, 0);
  ctx.closePath();

  const palmGrad = ctx.createRadialGradient(0, 28, 4, 0, 28, 42);
  palmGrad.addColorStop(0, vrHighlight);
  palmGrad.addColorStop(0.45, vrInner);
  palmGrad.addColorStop(1, 'rgba(30,180,220,0)');
  ctx.fillStyle = palmGrad;
  ctx.fill();

  // Edge glow (palm outline)
  ctx.strokeStyle = vrEdge;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();

  // Internal panel lines
  ctx.strokeStyle = 'rgba(100,220,255,0.15)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-20, 15);
  ctx.lineTo(20, 15);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-22, 35);
  ctx.lineTo(22, 35);
  ctx.stroke();

  // Center energy circle
  ctx.beginPath();
  ctx.arc(0, 28, 8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,220,255,0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 28, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(150,240,255,0.35)';
  ctx.fill();

  // Knuckle joint dots
  for (let i = 0; i < 4; i++) {
    const kx = -16 + i * 11;
    ctx.beginPath();
    ctx.arc(kx, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = vrJoint;
    ctx.fill();
    ctx.strokeStyle = vrEdge;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // ────────────── THUMB DETAIL ─────────────
  ctx.save();
  ctx.translate(-30, 28);
  {
    const thumbCurl = -0.5 + grip * 1.1;
    ctx.rotate(thumbCurl);
  }
  drawVRFingerDetail(ctx, 16, 42, true);
  ctx.restore();

  // ────────────── FOUR FINGERS DETAIL ──────
  for (const f of fingerDefs) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const curl = f.restAngle + grip * (1.0 + Math.abs(f.restAngle) * 0.3);
    ctx.rotate(curl);
    drawVRFingerDetail(ctx, f.w, f.len, false);
    ctx.restore();
  }

  ctx.restore();
}

/** Draw VR finger detail (outline, joints, glow) on top of the
 *  unified silhouette. No base fill needed — already covered. */
function drawVRFingerDetail(
  ctx: CanvasRenderingContext2D,
  w: number,
  length: number,
  isThumb: boolean,
) {
  const hw = w / 2;
  const segments = isThumb ? 2 : 3;
  const segLen = length / segments;

  // ── Finger capsule outline only ───────────
  ctx.beginPath();
  ctx.moveTo(-hw, 4);      // start slightly below 0 to overlap palm
  ctx.lineTo(-hw, -length + hw);
  ctx.arc(0, -length + hw, hw, Math.PI, 0);
  ctx.lineTo(hw, 4);

  // Neon edge outline (don't close bottom — it merges into palm)
  ctx.strokeStyle = 'rgba(0,220,255,0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Subtle inner highlight gradient (top half only, semi-transparent)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-hw + 1, 0);
  ctx.lineTo(-hw + 1, -length + hw);
  ctx.arc(0, -length + hw, hw - 1, Math.PI, 0);
  ctx.lineTo(hw - 1, 0);
  ctx.closePath();
  ctx.clip();

  const fg = ctx.createLinearGradient(-hw, 0, hw, 0);
  fg.addColorStop(0, 'rgba(15,120,180,0.15)');
  fg.addColorStop(0.35, 'rgba(80,210,250,0.22)');
  fg.addColorStop(0.5, 'rgba(160,240,255,0.2)');
  fg.addColorStop(0.65, 'rgba(80,210,250,0.22)');
  fg.addColorStop(1, 'rgba(15,120,180,0.15)');
  ctx.fillStyle = fg;
  ctx.fillRect(-hw, -length, w, length + 4);
  ctx.restore();

  // ── Joint rings ───────────────────────────
  for (let j = 1; j < segments; j++) {
    const jy = -segLen * j;
    ctx.beginPath();
    ctx.moveTo(-hw + 1, jy);
    ctx.lineTo(hw - 1, jy);
    ctx.strokeStyle = 'rgba(0,220,255,0.55)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Joint dot
    ctx.beginPath();
    ctx.arc(0, jy, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,200,255,0.6)';
    ctx.fill();
  }

  // ── Fingertip glow ────────────────────────
  const tipG = ctx.createRadialGradient(0, -length + hw, 1, 0, -length + hw, hw * 0.9);
  tipG.addColorStop(0, 'rgba(180,245,255,0.4)');
  tipG.addColorStop(1, 'rgba(180,245,255,0)');
  ctx.beginPath();
  ctx.arc(0, -length + hw, hw * 0.9, 0, Math.PI * 2);
  ctx.fillStyle = tipG;
  ctx.fill();

  // ── Center highlight line ─────────────────
  ctx.strokeStyle = 'rgba(150,240,255,0.15)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -length + hw + 2);
  ctx.stroke();
}

// ── Carried item mini-drawing ────────────────────────
export function drawCarriedItem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  item: string,
  scale: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  switch (item) {
    case 'lemon': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(-6, -6, 2, 0, 0, 30);
      g.addColorStop(0, '#fff9a0');
      g.addColorStop(0.4, '#f5e642');
      g.addColorStop(1, '#c9a800');
      ctx.fillStyle = g;
      ctx.fill();
      break;
    }
    case 'zinc-nail': {
      const g = ctx.createLinearGradient(-3, -25, 3, 25);
      g.addColorStop(0, '#b0c0cc');
      g.addColorStop(1, '#6a7d8e');
      ctx.fillStyle = g;
      ctx.fillRect(-3, -25, 6, 50);
      ctx.fillStyle = '#8a9ba8';
      ctx.beginPath();
      ctx.ellipse(0, -28, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'copper-wire': {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(0, -5 - i * 6, 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#d4844a';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      break;
    }
    case 'led': {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      const lg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 10);
      lg.addColorStop(0, '#ffaaaa');
      lg.addColorStop(1, '#cc3333');
      ctx.fillStyle = lg;
      ctx.fill();
      // Legs
      ctx.strokeStyle = '#cc5555';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, 10); ctx.lineTo(-4, 22); ctx.stroke();
      ctx.strokeStyle = '#5588cc';
      ctx.beginPath(); ctx.moveTo(4, 10); ctx.lineTo(4, 18); ctx.stroke();
      break;
    }
    default: {
      // Volcano experiment items + generic fallback
      const volcanoItems: Record<string, { color: string; shape: 'circle' | 'rect' | 'bottle'; label: string }> = {
        'volcano-model': { color: '#795548', shape: 'rect', label: '🌋' },
        'baking-soda': { color: '#F5F5F5', shape: 'rect', label: 'NaHCO₃' },
        'vinegar': { color: '#E8D5B7', shape: 'bottle', label: '🫗' },
        'dish-soap': { color: '#4CAF50', shape: 'bottle', label: '🧴' },
        'food-coloring': { color: '#FF1744', shape: 'bottle', label: '🔴' },
        'warm-water': { color: '#81D4FA', shape: 'circle', label: '💧' },
      };
      const vi = volcanoItems[item];
      if (vi) {
        if (vi.shape === 'bottle') {
          ctx.fillStyle = vi.color;
          ctx.beginPath();
          ctx.moveTo(-6, -20); ctx.lineTo(-3, -25); ctx.lineTo(3, -25); ctx.lineTo(6, -20);
          ctx.lineTo(8, 15); ctx.bezierCurveTo(8, 20, -8, 20, -8, 15);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1; ctx.stroke();
        } else if (vi.shape === 'rect') {
          ctx.fillStyle = vi.color;
          ctx.fillRect(-15, -12, 30, 24);
          ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1;
          ctx.strokeRect(-15, -12, 30, 24);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fillStyle = vi.color;
          ctx.fill();
        }
        ctx.fillStyle = '#333'; ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(vi.label, 0, 4);
        ctx.textAlign = 'left';
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#888';
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

// ── Pre-built animation sequences ────────────────────

/** Build a "pick from bottom, carry to target, place" animation */
export function buildPickAndPlace(
  canvasW: number,
  canvasH: number,
  targetX: number,
  targetY: number,
  item: string,
  onMutate: () => void,
  onComplete?: () => void,
): HandAnimation {
  const startX = canvasW / 2 - 30;
  const startY = canvasH + 80;  // off-screen below
  const hoverY = targetY + 20;  // slightly above target

  return {
    id: `pick-place-${item}-${Date.now()}`,
    hand: 'both',
    carryItem: item,
    mutateAtFrame: 3,   // state changes when hands "release"
    onMutate,
    onComplete,
    keyframes: [
      // 0: Start below screen, open hands
      { x: startX, y: startY, rotation: 0, grip: 0, scale: 0.7, duration: 500, easing: 'ease-out' },
      // 1: Rise to center with open hands
      { x: startX, y: canvasH * 0.7, rotation: 0, grip: 0, scale: 0.75, duration: 300, easing: 'ease-in-out' },
      // 2: Close grip (picking up)
      { x: startX, y: canvasH * 0.65, rotation: -0.05, grip: 0.85, scale: 0.75, duration: 600, easing: 'ease-in-out' },
      // 3: Carry to target position
      { x: targetX - 30, y: hoverY, rotation: 0, grip: 0.85, scale: 0.7, duration: 400, easing: 'ease-out' },
      // 4: Open hands (releasing)
      { x: targetX - 30, y: hoverY - 15, rotation: 0.03, grip: 0, scale: 0.7, duration: 400, easing: 'ease-in' },
      // 5: Slide back down off screen
      { x: targetX - 30, y: canvasH + 80, rotation: 0, grip: 0, scale: 0.65, duration: 500, easing: 'ease-in' },
    ],
  };
}

/** Build an "insert into" animation (push something into the lemon) */
export function buildInsertAnimation(
  canvasW: number,
  canvasH: number,
  lemonX: number,
  lemonY: number,
  item: string,
  offsetX: number, // where to push into relative to lemon center
  onMutate: () => void,
  onComplete?: () => void,
): HandAnimation {
  const startX = canvasW / 2 - 30;
  const startY = canvasH + 80;

  return {
    id: `insert-${item}-${Date.now()}`,
    hand: 'right',
    carryItem: item,
    mutateAtFrame: 3,
    onMutate,
    onComplete,
    keyframes: [
      // 0: Start below
      { x: startX, y: startY, rotation: 0, grip: 0, scale: 0.65, duration: 450, easing: 'ease-out' },
      // 1: Rise holding item
      { x: lemonX + offsetX, y: lemonY - 80, rotation: 0, grip: 0.9, scale: 0.65, duration: 400, easing: 'ease-in-out' },
      // 2: Position above insertion point
      { x: lemonX + offsetX, y: lemonY - 50, rotation: -0.1, grip: 0.9, scale: 0.65, duration: 500, easing: 'ease-in-out' },
      // 3: Push down (insert)
      { x: lemonX + offsetX, y: lemonY - 15, rotation: -0.05, grip: 0.7, scale: 0.65, duration: 300, easing: 'ease-out' },
      // 4: Release
      { x: lemonX + offsetX, y: lemonY - 40, rotation: 0, grip: 0, scale: 0.65, duration: 400, easing: 'ease-in' },
      // 5: Exit
      { x: lemonX + offsetX, y: canvasH + 80, rotation: 0, grip: 0, scale: 0.6, duration: 450, easing: 'ease-in' },
    ],
  };
}

/** Build a "roll lemon" animation (both hands pressing and rolling) */
export function buildRollAnimation(
  canvasW: number,
  canvasH: number,
  lemonX: number,
  lemonY: number,
  onMutate: () => void,
  onComplete?: () => void,
): HandAnimation {
  const startY = canvasH + 80;

  return {
    id: `roll-${Date.now()}`,
    hand: 'both',
    mutateAtFrame: 2,
    onMutate,
    onComplete,
    keyframes: [
      // 0: Rise from below
      { x: lemonX - 50, y: startY, rotation: 0, grip: 0, scale: 0.7, duration: 450, easing: 'ease-out' },
      // 1: Position at lemon sides
      { x: lemonX - 50, y: lemonY, rotation: 0.1, grip: 0.3, scale: 0.7, duration: 400, easing: 'ease-in-out' },
      // 2: Press and roll right
      { x: lemonX - 40, y: lemonY - 5, rotation: 0.15, grip: 0.6, scale: 0.72, duration: 600, easing: 'ease-in-out' },
      // 3: Roll left
      { x: lemonX - 55, y: lemonY, rotation: -0.1, grip: 0.6, scale: 0.72, duration: 600, easing: 'ease-in-out' },
      // 4: Roll right again
      { x: lemonX - 38, y: lemonY - 3, rotation: 0.12, grip: 0.5, scale: 0.71, duration: 500, easing: 'ease-in-out' },
      // 5: Release
      { x: lemonX - 50, y: lemonY - 20, rotation: 0, grip: 0, scale: 0.7, duration: 350, easing: 'ease-out' },
      // 6: Exit
      { x: lemonX - 50, y: canvasH + 80, rotation: 0, grip: 0, scale: 0.65, duration: 450, easing: 'ease-in' },
    ],
  };
}

/** Build a "connect wire / LED" animation */
export function buildConnectAnimation(
  canvasW: number,
  canvasH: number,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  item: string,
  onMutate: () => void,
  onComplete?: () => void,
): HandAnimation {
  const startX = canvasW / 2 - 30;
  const startY = canvasH + 80;

  return {
    id: `connect-${item}-${Date.now()}`,
    hand: 'right',
    carryItem: item,
    mutateAtFrame: 4,
    onMutate,
    onComplete,
    keyframes: [
      // 0: Start below
      { x: startX, y: startY, rotation: 0, grip: 0, scale: 0.65, duration: 400, easing: 'ease-out' },
      // 1: Pick up
      { x: fromX, y: fromY, rotation: 0, grip: 0.85, scale: 0.65, duration: 400, easing: 'ease-in-out' },
      // 2: Lift
      { x: fromX, y: fromY - 40, rotation: 0, grip: 0.85, scale: 0.65, duration: 300, easing: 'ease-out' },
      // 3: Move to target
      { x: toX, y: toY - 30, rotation: -0.08, grip: 0.85, scale: 0.65, duration: 500, easing: 'ease-in-out' },
      // 4: Place
      { x: toX, y: toY, rotation: 0, grip: 0.3, scale: 0.65, duration: 350, easing: 'ease-out' },
      // 5: Release and hover
      { x: toX, y: toY - 30, rotation: 0, grip: 0, scale: 0.65, duration: 300, easing: 'ease-in' },
      // 6: Exit
      { x: toX, y: canvasH + 80, rotation: 0, grip: 0, scale: 0.6, duration: 400, easing: 'ease-in' },
    ],
  };
}

/** Generic hand animation for reverse / flip actions */
export function buildFlipAnimation(
  canvasW: number,
  canvasH: number,
  targetX: number,
  targetY: number,
  item: string,
  onMutate: () => void,
  onComplete?: () => void,
): HandAnimation {
  const startY = canvasH + 80;

  return {
    id: `flip-${item}-${Date.now()}`,
    hand: 'right',
    mutateAtFrame: 3,
    onMutate,
    onComplete,
    keyframes: [
      { x: targetX, y: startY, rotation: 0, grip: 0, scale: 0.65, duration: 400, easing: 'ease-out' },
      { x: targetX, y: targetY + 10, rotation: 0, grip: 0.8, scale: 0.65, duration: 400, easing: 'ease-in-out' },
      { x: targetX, y: targetY - 20, rotation: 0.3, grip: 0.8, scale: 0.65, duration: 400, easing: 'ease-in-out' },
      { x: targetX, y: targetY - 10, rotation: Math.PI, grip: 0.8, scale: 0.65, duration: 500, easing: 'ease-in-out' },
      { x: targetX, y: targetY + 10, rotation: Math.PI, grip: 0.2, scale: 0.65, duration: 300, easing: 'ease-out' },
      { x: targetX, y: startY, rotation: 0, grip: 0, scale: 0.6, duration: 400, easing: 'ease-in' },
    ],
  };
}
