/* ZenSpaceState — single source of truth for app state */

const DEFAULT_FLOORPLAN = {
  roomWidth: 3.8,
  roomHeight: 3.2,
  items: []
};

const DEFAULT_ERGONOMICS = {
  userHeightCm: 178,
  deskHeightCm: 72,
  eyeDistanceCm: 65,
  monitorSize: 34
};

export class ZenSpaceState {
  constructor(initial = {}, version = 1) {
    this._version = version;
    this._data = {
      version,
      theme: initial.theme || 'walnut-minimalist',
      equipment: initial.equipment || [],
      floorplan: initial.floorplan ? { ...DEFAULT_FLOORPLAN, ...initial.floorplan } : { ...DEFAULT_FLOORPLAN },
      cableChecklist: initial.cableChecklist || [],
      ergonomicsProfile: initial.ergonomicsProfile ? { ...DEFAULT_ERGONOMICS, ...initial.ergonomicsProfile } : { ...DEFAULT_ERGONOMICS }
    };
    this._subscribers = [];
  }

  getState() {
    return {
      version: this._version,
      theme: this._data.theme,
      equipment: this._data.equipment,
      floorplan: this._data.floorplan,
      cableChecklist: this._data.cableChecklist,
      ergonomicsProfile: this._data.ergonomicsProfile
    };
  }

  getTheme() { return this._data.theme; }
  getEquipment() { return this._data.equipment; }
  getFloorplan() { return this._data.floorplan; }
  getCableChecklist() { return this._data.cableChecklist; }
  getErgonomicsProfile() { return this._data.ergonomicsProfile; }

  setTheme(theme) {
    this._data.theme = theme;
    this._notify();
  }

  setEquipment(equipment) {
    this._data.equipment = equipment;
    this._notify();
  }

  setFloorplan(floorplan) {
    this._data.floorplan = floorplan;
    this._notify();
  }

  setCableChecklist(checklist) {
    this._data.cableChecklist = checklist;
    this._notify();
  }

  setErgonomicsProfile(profile) {
    this._data.ergonomicsProfile = { ...this._data.ergonomicsProfile, ...profile };
    this._notify();
  }

  subscribe(fn) {
    this._subscribers.push(fn);
    return () => {
      this._subscribers = this._subscribers.filter(s => s !== fn);
    };
  }

  _notify() {
    const state = this.getState();
    this._subscribers.forEach(fn => fn(state));
  }

  getDashboardMetrics() {
    const equipment = this._data.equipment || [];
    let totalCost = 0;
    let totalPower = 0;
    let totalCables = 0;
    equipment.forEach(item => {
      totalCost += Number(item.cost || 0);
      totalPower += Number(item.powerDraw || 0);
      totalCables += Array.isArray(item.cablesNeeded) ? item.cablesNeeded.length : 0;
    });

    const checklist = this._data.cableChecklist || [];
    const completed = checklist.filter(i => i.completed).length;
    const cableProgress = checklist.length ? Math.round((completed / checklist.length) * 100) : 0;

    const profile = this._data.ergonomicsProfile;
    const seatedEyeHeight = Math.round(profile.userHeightCm * 0.71 - 10);
    const monitorCenterHeight = Math.round(seatedEyeHeight - (profile.monitorSize * 2.54 * 0.45));
    const standHeight = Math.max(10, monitorCenterHeight - profile.deskHeightCm + Math.round(profile.monitorSize * 2.54 * 0.25));
    const ergoScore = Math.min(100, Math.max(60, Math.round(
      92 +
      (standHeight >= 10 && standHeight <= 25 ? 3 : -2) +
      (profile.eyeDistanceCm >= 55 && profile.eyeDistanceCm <= 75 ? 3 : -2) +
      (cableProgress === 100 ? 2 : 0)
    )));

    return {
      deviceCount: equipment.length,
      totalCost,
      totalPower,
      totalCables,
      cableProgress,
      ergoScore,
      seatedEyeHeight,
      roomArea: (this._data.floorplan.roomWidth * this._data.floorplan.roomHeight).toFixed(2)
    };
  }

  static migrate(raw) {
    if (!raw || typeof raw !== 'object') return {};
    const migrated = { ...raw, version: raw.version || 1 };
    if (!migrated.floorplan) migrated.floorplan = { ...DEFAULT_FLOORPLAN };
    if (!migrated.ergonomicsProfile) {
      migrated.ergonomicsProfile = raw.ergonomics ? { ...DEFAULT_ERGONOMICS, ...raw.ergonomics } : { ...DEFAULT_ERGONOMICS };
    }
    if (!migrated.cableChecklist) migrated.cableChecklist = [];
    if (!migrated.equipment) migrated.equipment = [];
    if (!migrated.theme) migrated.theme = 'walnut-minimalist';
    return migrated;
  }
}
