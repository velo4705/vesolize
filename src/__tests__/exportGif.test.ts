import { describe, expect, it } from 'vitest';
import { planGifFrames } from '../utils/exportGif';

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

  it('handles a single step', () => {
    const plan = planGifFrames(1, 180, 240);
    expect(plan.stepCount).toBe(1);
    expect(plan.totalFrames).toBe(1);
  });
});

