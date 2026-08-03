/* ZenSpace App Main Controller */

import { StorageManager } from './storage.js';
import { FloorplanEditor } from './floorplan.js';
import { ErgonomicsCalculator } from './ergonomics.js';
import { CableRouter } from './cable-router.js';
import { EquipmentTracker } from './equipment.js';
import { MoodboardManager } from './moodboard.js';

class ZenSpaceApp {
  constructor() {
    this.state = null;
    this.floorplan = null;
    this.ergonomics = null;
    this.cableRouter = null;
    this.equipmentTracker = null;
    this.moodboard = null;
  }

  async init() {
    // 1. Fetch JSON Presets
    const presetsRes = await fetch('./data/presets.json');
    const presets = await presetsRes.json();

    const booksRes = await fetch('./data/books.json');
    const books = await booksRes.json();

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
    this.initMoodboard(presets.themes);
    this.renderBooks(books);

    // 5. Bind Header & Lovable Export Actions
    this.bindExportModal();

    console.log('ZenSpace Application Ready!');
  }

  bindTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');

        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.remove('active'));

        tab.classList.add('active');
        const activeContent = document.getElementById(`tab-${target}`);
        if (activeContent) activeContent.classList.add('active');

        // Re-render canvases if switching to floorplan or ergonomics
        if (target === 'floorplan' && this.floorplan) {
          setTimeout(() => {
            this.floorplan.initCanvas();
            this.floorplan.render();
          }, 50);
        } else if (target === 'ergonomics' && this.ergonomics) {
          setTimeout(() => {
            this.ergonomics.recalculate();
          }, 50);
        }
      });
    });
  }

  initFloorplan() {
    this.floorplan = new FloorplanEditor('floorplanCanvas', (metrics, items) => {
      document.getElementById('metricChairClearance').textContent = `${metrics.chairClearance} m`;
      document.getElementById('metricDogDistance').textContent = `${metrics.dogDistance} m`;
      document.getElementById('metricRoomArea').textContent = `${metrics.roomArea} m²`;

      this.state.floorplan = this.floorplan.getData();
      this.persist();
    });

    // Room dimension sliders
    const widthInput = document.getElementById('inputRoomWidth');
    const heightInput = document.getElementById('inputRoomHeight');
    const widthText = document.getElementById('valRoomWidthText');
    const heightText = document.getElementById('valRoomHeightText');

    if (this.state.floorplan) {
      if (widthInput) widthInput.value = this.state.floorplan.roomWidth || 3.8;
      if (heightInput) heightInput.value = this.state.floorplan.roomHeight || 3.2;
      if (widthText) widthText.textContent = `${widthInput.value} m`;
      if (heightText) heightText.textContent = `${heightInput.value} m`;
      this.floorplan.setRoomDimensions(widthInput.value, heightInput.value);
    }

    if (widthInput) {
      widthInput.addEventListener('input', (e) => {
        const val = e.target.value;
        if (widthText) widthText.textContent = `${val} m`;
        this.floorplan.setRoomDimensions(val, heightInput.value);
      });
    }

    if (heightInput) {
      heightInput.addEventListener('input', (e) => {
        const val = e.target.value;
        if (heightText) heightText.textContent = `${val} m`;
        this.floorplan.setRoomDimensions(widthInput.value, val);
      });
    }

    // Floorplan palette button listeners
    document.querySelectorAll('.palette-item').forEach(btn => {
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

  initMoodboard(themes) {
    this.moodboard = new MoodboardManager(themes, this.state.theme, (theme) => {
      this.state.theme = theme.id;
      this.persist();
    });
  }

  renderBooks(books) {
    const container = document.getElementById('booksGridContainer');
    if (!container) return;

    container.innerHTML = '';
    books.forEach(book => {
      const card = document.createElement('div');
      card.className = 'book-card';
      card.innerHTML = `
        <div class="book-cover" style="background:${book.coverBg};">
          <span class="book-tag">${book.tag}</span>
          <div style="font-size:0.75rem; font-weight:700;">★ ${book.rating} / 5.0</div>
        </div>
        <div class="book-body">
          <h4 class="book-title">${book.title}</h4>
          <div class="book-author">${book.author}</div>
          <p class="book-summary">${book.summary}</p>
        </div>
      `;
      container.appendChild(card);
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
        // Collect full app state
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
