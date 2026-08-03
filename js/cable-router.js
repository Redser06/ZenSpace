/* Cable Routing & Safety Checklist Manager */

export class CableRouter {
  constructor(checklistData, onUpdateCallback) {
    this.checklist = checklistData || [];
    this.onUpdateCallback = onUpdateCallback;
    this.initUI();
  }

  initUI() {
    this.renderChecklist();
  }

  renderChecklist() {
    const container = document.getElementById('cableChecklistContainer');
    if (!container) return;

    container.innerHTML = '';
    let completedCount = 0;

    this.checklist.forEach(item => {
      if (item.completed) completedCount++;

      const div = document.createElement('div');
      div.className = `checklist-item ${item.completed ? 'completed' : ''}`;
      div.innerHTML = `
        <div class="custom-checkbox">${item.completed ? '✓' : ''}</div>
        <div style="flex:1;">
          <div style="font-size:0.75rem; font-weight:700; color:var(--accent-secondary); text-transform:uppercase;">${item.category}</div>
          <div style="font-size:0.9rem; font-weight:500; margin-top:0.25rem;">${item.task}</div>
        </div>
      `;

      div.addEventListener('click', () => {
        item.completed = !item.completed;
        this.renderChecklist();
        if (this.onUpdateCallback) this.onUpdateCallback(this.checklist);
      });

      container.appendChild(div);
    });

    // Update Progress Indicator
    const progressEl = document.getElementById('cableProgressText');
    const progressBarEl = document.getElementById('cableProgressBar');
    if (progressEl) {
      progressEl.textContent = `${completedCount} of ${this.checklist.length} Completed`;
    }
    if (progressBarEl) {
      const pct = this.checklist.length ? (completedCount / this.checklist.length) * 100 : 0;
      progressBarEl.style.width = `${pct}%`;
    }
  }

  getData() {
    return this.checklist;
  }
}
