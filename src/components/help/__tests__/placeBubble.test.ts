import { describe, it, expect } from 'vitest';
import { placeBubble } from '../CoachMark';

const view = { width: 1400, height: 900 };

describe('placeBubble', () => {
  it('puts the bubble to the right of a sidebar element', () => {
    const pos = placeBubble({ top: 60, left: 10, width: 280, height: 50 }, 150, view);
    expect(pos.side).toBe('right');
    expect(pos.left).toBeGreaterThan(290);
  });

  it('puts the bubble below a toolbar button at the right edge', () => {
    const pos = placeBubble({ top: 18, left: 1250, width: 130, height: 36 }, 150, view);
    expect(pos.side).toBe('below');
    expect(pos.left + 320).toBeLessThanOrEqual(view.width - 12);
  });

  it('puts the bubble above an element at the bottom right', () => {
    const pos = placeBubble({ top: 820, left: 1300, width: 80, height: 60 }, 150, view);
    expect(pos.side).toBe('above');
  });
});
