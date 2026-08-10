/* Equipment Tracker & Power Budget Module */

export class EquipmentTracker {
  constructor(initialEquipment, onUpdateCallback, stateManager) {
    this.equipment = initialEquipment || [];
    this.onUpdateCallback = onUpdateCallback;
    this.state = stateManager;
    this.initUI();
  }

  initUI() {
    this.renderCards();
    this.bindEvents();
  }

  bindEvents() {
    const addBtn = document.getElementById('btnAddEquipment');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.showAddModal());
    }

    const modalSaveBtn = document.getElementById('btnSaveModalGear');
    if (modalSaveBtn) {
      modalSaveBtn.addEventListener('click', () => this.saveModalGear());
    }

    // Modal close buttons
    const modalCloseBtn = document.getElementById('btnCloseGearModal');
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', () => this.hideAddModal());
    }
  }

  renderCards() {
    const container = document.getElementById('eqCardsGrid');
    if (!container) return;

    container.innerHTML = '';

    let totalCost = 0;
    let totalPower = 0;
    let totalCables = 0;

    this.equipment.forEach(item => {
      totalCost += Number(item.cost || 0);
      totalPower += Number(item.powerDraw || 0);
      totalCables += (item.cablesNeeded ? item.cablesNeeded.length : 0);

      const article = document.createElement('article');
      article.className = 'glass-panel rounded-xl overflow-hidden glow-hover transition-all duration-300 group flex flex-col p-md';
      const costFormatted = Number(item.cost || 0).toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      });
      article.innerHTML = `
        <div class="flex justify-between items-start mb-2">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="font-headline-sm text-headline-sm text-on-surface">${item.name}</h4>
              <span class="px-2 py-0.5 rounded text-[10px] font-label-caps uppercase ${item.status === 'Owned' ? 'bg-secondary/20 text-secondary border border-secondary/30' : 'bg-tertiary-container/20 text-tertiary border border-tertiary/30'}">${item.status}</span>
            </div>
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">${item.category} • ${item.mount || 'Desktop'}</p>
          </div>
          <span class="font-metric-display text-metric-display text-primary">$${costFormatted}</span>
        </div>

        <div class="mt-4 pt-sm border-t border-outline-variant/20 flex justify-between items-center">
          <div class="flex gap-2">
            <div class="bg-surface-container px-2.5 py-1 rounded text-[11px] text-on-surface-variant flex items-center gap-1 border border-outline-variant/20">
              <span class="material-symbols-outlined text-[14px]">power</span> ${item.powerDraw || 0}W Power
            </div>
            <div class="bg-surface-container px-2.5 py-1 rounded text-[11px] text-on-surface-variant flex items-center gap-1 border border-outline-variant/20">
              <span class="material-symbols-outlined text-[14px]">cable</span> ${item.cablesNeeded ? item.cablesNeeded.length : 0} Cables
            </div>
          </div>

          <button class="btn-delete-gear p-1 text-outline hover:text-error transition-colors" data-id="${item.id}" aria-label="Delete ${item.name}" title="Delete Item">
            <span class="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
      `;

      container.appendChild(article);
    });

    // Add New Gear Card Button
    const addCard = document.createElement('article');
    addCard.className = 'glass-panel rounded-xl overflow-hidden border-dashed border-2 border-outline-variant/50 hover:border-primary/50 transition-all duration-300 flex flex-col items-center justify-center p-md min-h-[140px] cursor-pointer group bg-surface-container-low/30 hover:bg-surface-container/50';
    addCard.innerHTML = `
      <div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center mb-2 group-hover:scale-110 transition-transform group-hover:bg-primary-container group-hover:text-on-primary-container text-on-surface-variant">
        <span class="material-symbols-outlined text-xl">add</span>
      </div>
      <h4 class="font-headline-sm text-headline-sm text-on-surface-variant group-hover:text-on-surface transition-colors text-sm">Log New Equipment</h4>
    `;
    addCard.addEventListener('click', () => this.showAddModal());
    addCard.setAttribute('role', 'button');
    addCard.setAttribute('aria-label', 'Add new equipment');
    container.appendChild(addCard);

    // Delete button bindings
    container.querySelectorAll('.btn-delete-gear').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        this.deleteGear(id);
      });
    });

    // Update summary cards & dashboard device count
    const totalCostEl = document.getElementById('summaryTotalCost');
    const totalPowerEl = document.getElementById('summaryTotalPower');
    const totalCablesEl = document.getElementById('summaryTotalCables');
    const dashDeviceCount = document.getElementById('dashDeviceCount');

    if (totalCostEl) totalCostEl.textContent = `$${totalCost.toLocaleString()}`;
    if (totalPowerEl) totalPowerEl.textContent = `${totalPower} W`;
    if (totalCablesEl) totalCablesEl.textContent = `${totalCables} Connections`;
    if (dashDeviceCount) dashDeviceCount.textContent = `${this.equipment.length}`;
  }

  deleteGear(id) {
    this.equipment = this.equipment.filter(item => item.id !== id);
    this.renderCards();
    if (this.onUpdateCallback) this.onUpdateCallback(this.equipment);
  }

  showAddModal() {
    const modal = document.getElementById('gearModalOverlay');
    if (modal) modal.classList.add('active');
  }

  hideAddModal() {
    const modal = document.getElementById('gearModalOverlay');
    if (modal) modal.classList.remove('active');
  }

  saveModalGear() {
    const name = document.getElementById('gearInputName')?.value || 'New Equipment';
    const category = document.getElementById('gearInputCategory')?.value || 'General';
    const cost = parseFloat(document.getElementById('gearInputCost')?.value) || 0;
    const power = parseInt(document.getElementById('gearInputPower')?.value) || 0;
    const status = document.getElementById('gearInputStatus')?.value || 'To Buy';
    const mount = document.getElementById('gearInputMount')?.value || 'Desktop';
    const cablesRaw = document.getElementById('gearInputCables')?.value || 'Power Cable';
    const cablesNeeded = cablesRaw.split(',').map(s => s.trim()).filter(Boolean);

    const newItem = {
      id: `eq-${Date.now()}`,
      name,
      category,
      cost,
      powerDraw: power,
      mount,
      status,
      cablesNeeded: cablesNeeded.length > 0 ? cablesNeeded : ['Power Cable']
    };

    this.equipment.push(newItem);
    this.renderCards();
    this.hideAddModal();

    // Reset form inputs
    const nameInput = document.getElementById('gearInputName');
    if (nameInput) nameInput.value = '';

    if (this.onUpdateCallback) this.onUpdateCallback(this.equipment);
  }

  getData() {
    return this.equipment;
  }
}
