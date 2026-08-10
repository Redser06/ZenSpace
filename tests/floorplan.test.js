import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FloorplanEditor } from '../js/floorplan.js';

function createMockContext() {
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    setLineDash: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    textAlign: '',
    textBaseline: ''
  };
}

describe('FloorplanEditor smoke test', () => {
  let canvas;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    canvas.id = 'floorplanCanvas';
    canvas.width = 800;
    canvas.height = 600;
    canvas.style.width = '800px';
    canvas.style.height = '600px';
    canvas.getContext = vi.fn(() => createMockContext());
    document.body.appendChild(canvas);
  });

  it('initializes with default items', () => {
    const editor = new FloorplanEditor('floorplanCanvas');
    expect(editor.items.length).toBeGreaterThan(0);
    expect(editor.items.some(i => i.type === 'desk')).toBe(true);
  });

  it('adds, rotates, and deletes an item', () => {
    const changes = [];
    const editor = new FloorplanEditor('floorplanCanvas', (metrics, items) => {
      changes.push({ metrics, itemCount: items.length });
    });

    editor.addItem('bookshelf', 'Bookcase', 1.0, 0.4, '#9333ea');
    expect(editor.items.some(i => i.type === 'bookshelf')).toBe(true);
    expect(changes.length).toBeGreaterThan(0);

    editor.rotateSelected();
    expect(editor.selectedItem.rotation).toBe(90);

    const beforeDelete = editor.items.length;
    editor.deleteSelected();
    expect(editor.items.length).toBe(beforeDelete - 1);
    expect(editor.items.some(i => i.type === 'bookshelf')).toBe(false);
  });

  it('calculates clearances after changing room dimensions', () => {
    const editor = new FloorplanEditor('floorplanCanvas');
    editor.setRoomDimensions(4.0, 3.5);
    const metrics = editor.calculateClearances();
    expect(metrics).toHaveProperty('chairClearance');
    expect(metrics).toHaveProperty('dogDistance');
    expect(typeof metrics.chairClearance).toBe('number');
    expect(typeof metrics.dogDistance).toBe('number');
    expect(metrics).toHaveProperty('chairClearanceOk');
    expect(metrics).toHaveProperty('dogDistanceOk');
  });

  it('clamps items inside room after resize', () => {
    const editor = new FloorplanEditor('floorplanCanvas');
    editor.addItem('desk', 'Big Desk', 1.8, 0.9, '#d4a373');
    editor.selectedItem.x = 5.0; // far outside
    editor.setRoomDimensions(3.0, 3.0);
    expect(editor.selectedItem.x).toBeLessThanOrEqual(3.0);
  });
});
