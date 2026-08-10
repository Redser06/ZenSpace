import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorageManager } from '../js/storage.js';

describe('StorageManager', () => {
  let store;

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: (key) => (store[key] ?? null),
      setItem: (key, value) => { store[key] = String(value); },
      removeItem: (key) => { delete store[key]; },
      clear: () => { store = {}; }
    });
  });

  it('loads null when localStorage is empty', () => {
    expect(StorageManager.loadData()).toBeNull();
  });

  it('saves and loads data with version', () => {
    StorageManager.saveData({ theme: 'walnut-minimalist', equipment: [] });
    const loaded = StorageManager.loadData();
    expect(loaded.version).toBe(1);
    expect(loaded.theme).toBe('walnut-minimalist');
  });

  it('gracefully handles malformed localStorage', () => {
    localStorage.setItem('zen_space_office_data_v1', 'not-json');
    expect(StorageManager.loadData()).toBeNull();
  });
});

describe('StorageManager export sanitization', () => {
  it('produces a JSON package for Lovable export', () => {
    const data = {
      theme: 'walnut-minimalist',
      floorplan: { roomWidth: 4.0, roomHeight: 3.5, items: [] },
      equipment: [{ id: 'eq-1', name: 'Monitor' }],
      cableChecklist: [{ id: 'cb-1', task: 'Test', completed: true }],
      ergonomicsProfile: { userHeightCm: 180, deskHeightCm: 75, eyeDistanceCm: 70, monitorSize: 32 }
    };
    const json = StorageManager.exportLovableSchema(data);
    const pkg = JSON.parse(json);
    expect(pkg.app_meta.name).toContain('ZenSpace');
    expect(pkg.tables.projects[0].room_area_m2).toBe(14);
    expect(pkg.tables.equipment.length).toBe(1);
    expect(pkg.tables.cable_checklist[0].completed).toBe(true);
  });

  it('uses safe defaults when data fields are missing', () => {
    const json = StorageManager.exportLovableSchema({});
    const pkg = JSON.parse(json);
    expect(pkg.tables.projects[0].room_width_m).toBe(3.5);
    expect(pkg.tables.projects[0].room_depth_m).toBe(3.0);
    expect(pkg.tables.equipment).toEqual([]);
    expect(pkg.tables.cable_checklist).toEqual([]);
    expect(pkg.tables.ergonomics_profile.userHeightCm).toBe(178);
  });

  it('does not include public read access in the SQL seed', () => {
    const json = StorageManager.exportLovableSchema({});
    expect(json).not.toContain('Public Read Access');
    expect(json).not.toMatch(/FOR SELECT\s+USING\s*\(\s*true\s*\)/);
  });

  it('restricts policies to authenticated users only', () => {
    const json = StorageManager.exportLovableSchema({});
    expect(json).toContain('TO authenticated');
    expect(json).not.toContain('TO anon');
    expect(json).not.toContain('FOR SELECT TO public');
  });
});
