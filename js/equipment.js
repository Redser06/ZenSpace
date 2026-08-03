/* Equipment Tracker & Power Budget Module */

export class EquipmentTracker {
  constructor(initialEquipment, onUpdateCallback) {
    this.equipment = initialEquipment || [];
    this.onUpdateCallback = onUpdateCallback;
    this.initUI();
  }

  initUI() {
    this.renderTable();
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
  }

  renderTable() {
    const tbody = document.getElementById('eqTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    let totalCost = 0;
    let totalPower = 0;
    let totalCables = 0;

    this.equipment.forEach(item => {
      totalCost += Number(item.cost || 0);
      totalPower += Number(item.powerDraw || 0);
      totalCables += (item.cablesNeeded ? item.cablesNeeded.length : 0);

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${item.name}</strong></td>
        <td><span class="badge badge-purple">${item.category}</span></td>
        <td>${item.mount || 'Desktop'}</td>
        <td>${item.powerDraw ? item.powerDraw + ' W' : '0 W'}</td>
        <td>${item.cablesNeeded ? item.cablesNeeded.map(c => `<span class="badge badge-cyan" style="font-size:0.7rem;">${c}</span>`).join(' ') : 'None'}</td>
        <td><strong>$${item.cost}</strong></td>
        <td>
          <span class="badge ${item.status === 'Owned' ? 'badge-emerald' : 'badge-amber'}">${item.status}</span>
        </td>
        <td>
          <button class="btn-secondary btn-delete-gear" data-id="${item.id}" style="padding:0.25rem 0.6rem; font-size:0.75rem; color:var(--accent-rose);">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Delete button bindings
    tbody.querySelectorAll('.btn-delete-gear').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        this.deleteGear(id);
      });
    });

    // Update summary cards
    const totalCostEl = document.getElementById('summaryTotalCost');
    const totalPowerEl = document.getElementById('summaryTotalPower');
    const totalCablesEl = document.getElementById('summaryTotalCables');

    if (totalCostEl) totalCostEl.textContent = `$${totalCost.toLocaleString()}`;
    if (totalPowerEl) totalPowerEl.textContent = `${totalPower} Watts`;
    if (totalCablesEl) totalCablesEl.textContent = `${totalCables} Cables`;
  }

  deleteGear(id) {
    this.equipment = this.equipment.filter(item => item.id !== id);
    this.renderTable();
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
    const mount = document.getElementById('gearInputMount')?.value || 'Desktop';
    const status = document.getElementById('gearInputStatus')?.value || 'To Buy';

    const newItem = {
      id: `eq-${Date.now()}`,
      name,
      category,
      cost,
      powerDraw: power,
      mount,
      status,
      cablesNeeded: ["Power Cable"]
    };

    this.equipment.push(newItem);
    this.renderTable();
    this.hideAddModal();
    if (this.onUpdateCallback) this.onUpdateCallback(this.equipment);
  }

  getData() {
    return this.equipment;
  }
}
