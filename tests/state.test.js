import { describe, it, expect, beforeEach } from 'vitest';
import { ZenSpaceState } from '../js/state.js';

describe('ZenSpaceState', () => {
  let state;

  beforeEach(() => {
    state = new ZenSpaceState();
  });

  it('initializes with sensible defaults', () => {
    const s = state.getState();
    expect(s.version).toBe(1);
    expect(s.theme).toBe('walnut-minimalist');
    expect(s.floorplan.roomWidth).toBe(3.8);
    expect(s.floorplan.roomHeight).toBe(3.2);
    expect(Array.isArray(s.equipment)).toBe(true);
    expect(Array.isArray(s.cableChecklist)).toBe(true);
  });

  it('notifies subscribers when floorplan changes', () => {
    const spy = vi.fn();
    state.subscribe(spy);
    state.setFloorplan({ roomWidth: 4.0, roomHeight: 3.5, items: [] });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({
      floorplan: { roomWidth: 4.0, roomHeight: 3.5, items: [] }
    }));
  });

  it('allows unsubscribing', () => {
    const spy = vi.fn();
    const unsubscribe = state.subscribe(spy);
    unsubscribe();
    state.setEquipment([{ id: 'eq-1', name: 'Test' }]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('computes dashboard metrics from state', () => {
    state.setEquipment([
      { id: 'eq-1', cost: 100, powerDraw: 50, cablesNeeded: ['Power'] },
      { id: 'eq-2', cost: 250, powerDraw: 120, cablesNeeded: ['HDMI', 'Power'] }
    ]);
    state.setCableChecklist([
      { id: 'cb-1', completed: true },
      { id: 'cb-2', completed: false }
    ]);
    const metrics = state.getDashboardMetrics();
    expect(metrics.deviceCount).toBe(2);
    expect(metrics.totalCost).toBe(350);
    expect(metrics.totalPower).toBe(170);
    expect(metrics.totalCables).toBe(3);
    expect(metrics.cableProgress).toBe(50);
  });
});
