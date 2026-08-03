/* ZenSpace App Main Controller */

import { StorageManager } from './storage.js';
import { FloorplanEditor } from './floorplan.js';
import { ErgonomicsCalculator } from './ergonomics.js';
import { CableRouter } from './cable-router.js';
import { EquipmentTracker } from './equipment.js';

class ZenSpaceApp {
  constructor() {
    this.state = null;
    this.floorplan = null;
    this.ergonomics = null;
    this.cableRouter = null;
    this.equipmentTracker = null;
  }

  async init() {
    // 1. Fetch JSON Presets
    const presetsRes = await fetch('./data/presets.json');
    const presets = await presetsRes.json();

    // 2. Load LocalStorage or Default State
    const savedData = StorageManager.loadData();
    this.state = savedData || {
      theme: 'walnut-minimalist',
      equipment: presets.defaultEquipment,
      cableChecklist: presets.cableChecklist,
      floorplan: { roomWidth: 3.8, roomHeight: 3.2 }
    };

    // 3. Init Navigation & Tabs
    this.bindTabs();

    // 4. Init Sub-Modules
    this.initFloorplan();
    this.initErgonomics();
    this.initCableRouter();
    this.initEquipment();

    // 5. Bind Header & Lovable Export Actions
    this.bindExportModal();

    console.log('ZenSpace 2.4 Pro Studio Application Ready!');
  }

  bindTabs() {
    const desktopTabs = document.querySelectorAll('.nav-item[data-tab]');
    const mobileTabs = document.querySelectorAll('.mobile-nav-item[data-tab]');
    const contents = document.querySelectorAll('.tab-content');

    const switchTab = (target) => {
      // Update Desktop Nav Active States
      desktopTabs.forEach(t => {
        if (t.getAttribute('data-tab') === target) {
          t.className = "nav-item active flex items-center gap-md px-md py-sm rounded-lg bg-primary-container text-on-primary-container transition-all duration-200 w-full text-left";
        } else {
          t.className = "nav-item flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-all duration-200 w-full text-left";
        }
      });

      // Update Mobile Nav Active States
      mobileTabs.forEach(t => {
        if (t.getAttribute('data-tab') === target) {
          t.className = "mobile-nav-item active flex flex-col items-center justify-center bg-secondary-container text-on-secondary-container rounded-xl px-xs py-1 scale-95 transition-all duration-300";
        } else {
          t.className = "mobile-nav-item flex flex-col items-center justify-center text-on-surface-variant opacity-70 hover:opacity-100 scale-95 transition-all duration-300";
        }
      });

      // Toggle Active Tab Content Section
      contents.forEach(c => {
        if (c.id === `tab-${target}`) {
          c.classList.add('active');
        } else {
          c.classList.remove('active');
        }
      });

      // Re-render Canvases when visible
      if (target === 'floorplan' && this.floorplan) {
        setTimeout(() => {
          this.floorplan.initCanvas();
          this.floorplan.render();
        }, 60);
      } else if (target === 'ergonomics' && this.ergonomics) {
        setTimeout(() => {
          this.ergonomics.recalculate();
        }, 60);
      }
    };

    desktopTabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.getAttribute('data-tab')));
    });

    mobileTabs.forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.getAttribute('data-tab')));
    });
  }

  initFloorplan() {
    this.floorplan = new FloorplanEditor('floorplanCanvas', (metrics, items) => {
      const chairEl = document.getElementById('metricChairClearance');
      const dogEl = document.getElementById('metricDogDistance');

      if (chairEl) chairEl.textContent = `${metrics.chairClearance} m`;
      if (dogEl) dogEl.textContent = `${metrics.dogDistance} m`;

      this.state.floorplan = this.floorplan.getData();
      this.persist();
    });

    // Room dimension inputs
    const widthInput = document.getElementById('inputRoomWidth');
    const heightInput = document.getElementById('inputRoomHeight');

    if (this.state.floorplan) {
      if (widthInput) widthInput.value = this.state.floorplan.roomWidth || 3.8;
      if (heightInput) heightInput.value = this.state.floorplan.roomHeight || 3.2;
      this.floorplan.setRoomDimensions(widthInput ? widthInput.value : 3.8, heightInput ? heightInput.value : 3.2);
    }

    if (widthInput) {
      widthInput.addEventListener('input', (e) => {
        this.floorplan.setRoomDimensions(e.target.value, heightInput ? heightInput.value : 3.2);
      });
    }

    if (heightInput) {
      heightInput.addEventListener('input', (e) => {
        this.floorplan.setRoomDimensions(widthInput ? widthInput.value : 3.8, e.target.value);
      });
    }

    // Palette item add buttons
    document.querySelectorAll('.palette-add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-type');
        const label = btn.getAttribute('data-label');
        const w = parseFloat(btn.getAttribute('data-w')) || 0.8;
        const h = parseFloat(btn.getAttribute('data-h')) || 0.6;
        const color = btn.getAttribute('data-color') || '#a855f7';
        this.floorplan.addItem(type, label, w, h, color);
      });
    });

    document.getElementById('btnRotateItem')?.addEventListener('click', () => this.floorplan.rotateSelected());
    document.getElementById('btnDeleteItem')?.addEventListener('click', () => this.floorplan.deleteSelected());

    // Wall snap buttons
    document.querySelectorAll('.btn-wall-snap').forEach(btn => {
      btn.addEventListener('click', () => {
        const wall = btn.getAttribute('data-wall');
        this.floorplan.attachSelectedToWall(wall);
      });
    });
  }

  initErgonomics() {
    this.ergonomics = new ErgonomicsCalculator('ergoContainer');
  }

  initCableRouter() {
    this.cableRouter = new CableRouter(this.state.cableChecklist, (updatedList) => {
      this.state.cableChecklist = updatedList;
      this.persist();
    });
  }

  initEquipment() {
    this.equipmentTracker = new EquipmentTracker(this.state.equipment, (updatedEq) => {
      this.state.equipment = updatedEq;
      this.persist();
    });
  }

  bindExportModal() {
    const exportBtn = document.getElementById('btnExportLovable');
    const modal = document.getElementById('lovableModalOverlay');
    const closeBtn = document.getElementById('btnCloseLovableModal');
    const copyBtn = document.getElementById('btnCopyLovableJson');
    const jsonOutput = document.getElementById('lovableJsonOutput');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.state.floorplan = this.floorplan.getData();
        this.state.ergonomics = this.ergonomics.getData();
        const exportJson = StorageManager.exportLovableSchema(this.state);
        jsonOutput.value = exportJson;
        modal.classList.add('active');
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        jsonOutput.select();
        navigator.clipboard.writeText(jsonOutput.value);
        copyBtn.textContent = 'Copied to Clipboard!';
        setTimeout(() => copyBtn.textContent = 'Copy JSON Package', 2000);
      });
    }
  }

  persist() {
    StorageManager.saveData(this.state);
  }
}

// Boot application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new ZenSpaceApp();
  app.init();
});
