/* ZenSpace App Main Controller */

import { StorageManager } from './storage.js';
import { ZenSpaceState } from './state.js';
import { FloorplanEditor } from './floorplan.js';
import { ErgonomicsCalculator } from './ergonomics.js';
import { CableRouter } from './cable-router.js';
import { EquipmentTracker } from './equipment.js';

class ZenSpaceApp {
  constructor() {
    this.stateManager = null;
    this.floorplan = null;
    this.ergonomics = null;
    this.cableRouter = null;
    this.equipmentTracker = null;
  }

  async init() {
    // 1. Fetch JSON Presets with fallback
    let presets = {};
    try {
      const presetsRes = await fetch('./data/presets.json');
      if (presetsRes.ok) {
        presets = await presetsRes.json();
      } else {
        console.warn('presets.json returned status', presetsRes.status);
      }
    } catch (err) {
      console.warn('Failed to load presets.json; using fallback defaults.', err);
    }

    const defaultEquipment = presets.defaultEquipment || [];
    const defaultCableChecklist = presets.cableChecklist || [];

    // 2. Load LocalStorage or Default State
    const savedData = StorageManager.loadData();
    const migrated = ZenSpaceState.migrate(savedData || {
      theme: 'walnut-minimalist',
      equipment: defaultEquipment,
      cableChecklist: defaultCableChecklist,
      floorplan: { roomWidth: 3.8, roomHeight: 3.2 },
      ergonomicsProfile: { userHeightCm: 178, deskHeightCm: 72, eyeDistanceCm: 65, monitorSize: 34 }
    });

    this.stateManager = new ZenSpaceState(migrated);
    this.stateManager.subscribe((state) => {
      StorageManager.saveData(state);
      this.updateDashboard(state);
    });

    // 3. Init Navigation & Tabs
    this.bindTabs();
    this.bindHeaderActions();
    this.bindMobileNavToggle();

    // 4. Init Sub-Modules
    this.initFloorplan();
    this.initErgonomics();
    this.initCableRouter();
    this.initEquipment();

    // 5. Bind Header & Lovable Export Actions
    this.bindExportModal();

    // Initial dashboard render
    this.updateDashboard(this.stateManager.getState());

    console.log('ZenSpace 2.5 Pro Studio Application Ready!');
  }

  bindTabs() {
    const desktopTabs = document.querySelectorAll('.nav-item[data-tab]');
    const mobileTabs = document.querySelectorAll('.mobile-nav-item[data-tab]');
    const contents = document.querySelectorAll('.tab-content');

    if (!desktopTabs.length && !mobileTabs.length) return;

    const switchTab = (target) => {
      // Update Desktop Nav Active States
      desktopTabs.forEach(t => {
        const isActive = t.getAttribute('data-tab') === target;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      // Update Mobile Nav Active States
      mobileTabs.forEach(t => {
        const isActive = t.getAttribute('data-tab') === target;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      // Toggle Active Tab Content Section
      contents.forEach(c => {
        const isActive = c.id === `tab-${target}`;
        c.classList.toggle('active', isActive);
        if (isActive) c.setAttribute('aria-hidden', 'false');
        else c.setAttribute('aria-hidden', 'true');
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
      tab.setAttribute('role', 'tab');
      tab.addEventListener('click', () => switchTab(tab.getAttribute('data-tab')));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          switchTab(tab.getAttribute('data-tab'));
        }
      });
    });

    mobileTabs.forEach(tab => {
      tab.setAttribute('role', 'tab');
      tab.addEventListener('click', () => switchTab(tab.getAttribute('data-tab')));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          switchTab(tab.getAttribute('data-tab'));
        }
      });
    });
  }

  bindHeaderActions() {
    const newProjectBtn = document.getElementById('btnDashNewProject');
    if (newProjectBtn) {
      newProjectBtn.addEventListener('click', () => this.resetProject());
    }

    const settingsBtn = document.getElementById('btnSettingsHeader');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => {
        const confirmed = window.confirm('Settings panel is a future enhancement. Reset all app data to defaults?');
        if (confirmed) this.resetProject();
      });
    }
  }

  bindMobileNavToggle() {
    const toggleBtn = document.getElementById('btnToggleNav');
    const aside = document.querySelector('aside');
    if (!toggleBtn || !aside) return;

    toggleBtn.addEventListener('click', () => {
      aside.classList.toggle('mobile-nav-visible');
    });
  }

  resetProject() {
    if (this.floorplan) this.floorplan.items = [];
    this.stateManager = new ZenSpaceState({});
    this.stateManager.subscribe((state) => {
      StorageManager.saveData(state);
      this.updateDashboard(state);
    });
    StorageManager.saveData(this.stateManager.getState());
    window.location.reload();
  }

  initFloorplan() {
    const initialFloorplan = this.stateManager.getFloorplan();
    this.floorplan = new FloorplanEditor('floorplanCanvas', (metrics, items) => {
      const chairEl = document.getElementById('metricChairClearance');
      const dogEl = document.getElementById('metricDogDistance');

      if (chairEl) chairEl.textContent = `${metrics.chairClearance} m`;
      if (dogEl) dogEl.textContent = `${metrics.dogDistance} m`;

      // Color-code clearance values
      if (chairEl) chairEl.className = `font-body-sm font-semibold ${metrics.chairClearanceOk ? 'text-secondary' : 'text-error'}`;
      if (dogEl) dogEl.className = `font-body-sm font-semibold ${metrics.dogDistanceOk ? 'text-emerald-400' : 'text-error'}`;

      this.stateManager.setFloorplan(this.floorplan.getData());
    }, initialFloorplan.items || []);

    // Room dimension inputs
    const widthInput = document.getElementById('inputRoomWidth');
    const heightInput = document.getElementById('inputRoomHeight');

    const savedFloorplan = this.stateManager.getFloorplan();
    if (widthInput) widthInput.value = savedFloorplan.roomWidth || 3.8;
    if (heightInput) heightInput.value = savedFloorplan.roomHeight || 3.2;
    this.floorplan.setRoomDimensions(
      widthInput ? widthInput.value : 3.8,
      heightInput ? heightInput.value : 3.2
    );

    if (widthInput) {
      widthInput.addEventListener('input', () => {
        this.floorplan.setRoomDimensions(widthInput.value, heightInput ? heightInput.value : 3.2);
      });
    }

    if (heightInput) {
      heightInput.addEventListener('input', () => {
        this.floorplan.setRoomDimensions(widthInput ? widthInput.value : 3.8, heightInput.value);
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
    const initialProfile = this.stateManager.getErgonomicsProfile();
    this.ergonomics = new ErgonomicsCalculator('ergoContainer', initialProfile);

    // Sync inputs with saved values
    const heightInput = document.getElementById('inputUserHeight');
    const deskInput = document.getElementById('inputDeskHeight');
    const distInput = document.getElementById('inputEyeDist');
    const sizeInput = document.getElementById('inputMonitorSize');

    if (heightInput) heightInput.value = initialProfile.userHeightCm;
    if (deskInput) deskInput.value = initialProfile.deskHeightCm;
    if (distInput) distInput.value = initialProfile.eyeDistanceCm;
    if (sizeInput) sizeInput.value = initialProfile.monitorSize;

    // Update state when ergonomics values change
    const observer = () => {
      this.stateManager.setErgonomicsProfile(this.ergonomics.getData());
    };

    [heightInput, deskInput, distInput, sizeInput].forEach(input => {
      if (input) input.addEventListener('change', observer);
    });

    // Calibrate button saves current ergonomics profile
    document.getElementById('btnCalibrateErgo')?.addEventListener('click', () => {
      this.stateManager.setErgonomicsProfile(this.ergonomics.getData());
    });
  }

  initCableRouter() {
    this.cableRouter = new CableRouter(
      this.stateManager.getCableChecklist(),
      (updatedList) => {
        this.stateManager.setCableChecklist(updatedList);
      },
      this.stateManager
    );
  }

  initEquipment() {
    this.equipmentTracker = new EquipmentTracker(
      this.stateManager.getEquipment(),
      (updatedEq) => {
        this.stateManager.setEquipment(updatedEq);
      },
      this.stateManager
    );
  }

  bindExportModal() {
    const exportBtn = document.getElementById('btnExportLovable');
    const modal = document.getElementById('lovableModalOverlay');
    const closeBtn = document.getElementById('btnCloseLovableModal');
    const copyBtn = document.getElementById('btnCopyLovableJson');
    const jsonOutput = document.getElementById('lovableJsonOutput');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.stateManager.setFloorplan(this.floorplan.getData());
        this.stateManager.setErgonomicsProfile(this.ergonomics.getData());
        const state = this.stateManager.getState();
        const exportJson = StorageManager.exportLovableSchema(state);
        if (jsonOutput) jsonOutput.value = exportJson;
        if (modal) modal.classList.add('active');
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (modal) modal.classList.remove('active');
      });
    }

    if (copyBtn && jsonOutput) {
      copyBtn.addEventListener('click', async () => {
        jsonOutput.select();
        try {
          await navigator.clipboard.writeText(jsonOutput.value);
          copyBtn.textContent = 'Copied to Clipboard!';
        } catch (err) {
          // Fallback for insecure contexts
          const ok = document.execCommand('copy');
          copyBtn.textContent = ok ? 'Copied to Clipboard!' : 'Copy Failed';
          console.warn('Clipboard write failed; used fallback.', err);
        }
        setTimeout(() => copyBtn.textContent = 'Copy JSON Package', 2000);
      });
    }
  }

  updateDashboard(state) {
    const metrics = this.stateManager.getDashboardMetrics();

    const ergoScoreEl = document.getElementById('dashErgoScore');
    if (ergoScoreEl) {
      ergoScoreEl.textContent = `${metrics.ergoScore}%`;
      const bar = ergoScoreEl.closest('.glass-panel')?.querySelector('.bg-secondary');
      if (bar) bar.style.width = `${metrics.ergoScore}%`;
    }

    const deviceCountEl = document.getElementById('dashDeviceCount');
    if (deviceCountEl) deviceCountEl.textContent = metrics.deviceCount;

    const roomDimEl = document.getElementById('dashRoomDimensions');
    if (roomDimEl) roomDimEl.textContent = `${state.floorplan.roomWidth.toFixed(1)}m × ${state.floorplan.roomHeight.toFixed(1)}m`;

    const roomAreaEl = document.getElementById('dashRoomArea');
    if (roomAreaEl) roomAreaEl.textContent = `${metrics.roomArea} m²`;

    // Inventory summaries are already updated by EquipmentTracker
  }
}

// Boot application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new ZenSpaceApp();
  app.init();
});
