import { describe, expect, it } from 'vitest';
import { frameDelayForSpeed, planGifFrames } from '../utils/exportGif';

describe('frameDelayForSpeed', () => {
  it('maps the control-panel speed multiplier to ms per step', () => {
    expect(frameDelayForSpeed(4)).toBe(250);
    expect(frameDelayForSpeed(1)).toBe(1000);
    expect(frameDelayForSpeed(0.5)).toBe(2000);
    expect(frameDelayForSpeed(2.5)).toBe(400);
  });

  it('never goes below the 50ms GIF-safe floor', () => {
    expect(frameDelayForSpeed(20)).toBe(50);
    expect(frameDelayForSpeed(40)).toBe(50);
  });

  it('falls back to 1x for invalid speeds', () => {
    expect(frameDelayForSpeed(0)).toBe(1000);
    expect(frameDelayForSpeed(Number.NaN)).toBe(1000);
  });
});

describe('planGifFrames', () => {
  it('shows every step with crossfades when the budget allows', () => {
    const plan = planGifFrames(8, 80, 240);
    expect(plan.stepCount).toBe(8);
    expect(plan.tweenCount).toBeGreaterThanOrEqual(1);
    expect(plan.totalFrames).toBeLessThanOrEqual(240);
  });

  it('sacrifices tweens before sampling steps away', () => {
    // 100 steps at slow speed would need 800 frames with full tweens;
    // the budget should trim tweens first and still show all 100 steps.
    const plan = planGifFrames(100, 450, 240);
    expect(plan.stepCount).toBe(100);
    expect(plan.totalFrames).toBeLessThanOrEqual(240);
  });

  it('samples steps only when even one frame per step exceeds the budget', () => {
    const plan = planGifFrames(1000, 180, 240);
    expect(plan.stepCount).toBe(240);
    expect(plan.tweenCount).toBe(0);
    expect(plan.totalFrames).toBe(240);
  });

  it('keeps per-frame delay at a GIF-safe multiple of 10ms and at least 50ms', () => {
    for (const speed of [450, 180, 80]) {
      const plan = planGifFrames(50, speed, 240);
      expect(plan.perFrameDelayMs).toBeGreaterThanOrEqual(50);
      expect(plan.perFrameDelayMs % 10).toBe(0);
    }
  });

  it('holds the final frame for a 1-1.5s end pause before looping', () => {
    expect(planGifFrames(8, 80, 240).finalDelayMs).toBe(1200);
    expect(planGifFrames(8, 250, 240).finalDelayMs).toBe(1200);
    expect(planGifFrames(8, 450, 240).finalDelayMs).toBeGreaterThanOrEqual(1200);
    expect(planGifFrames(8, 450, 240).finalDelayMs).toBeLessThanOrEqual(1500);
    // Even when sampled frames are longer than the pause window, the
    // end pause stays capped at 1.5s.
    expect(planGifFrames(1000, 2000, 240).finalDelayMs).toBe(1500);
  });

  it('handles a single step', () => {
    const plan = planGifFrames(1, 180, 240);
    expect(plan.stepCount).toBe(1);
    expect(plan.totalFrames).toBe(1);
  });
});

