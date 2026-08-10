/* Cable Routing & Safety Checklist Manager */

export class CableRouter {
  constructor(checklistData, onUpdateCallback, stateManager) {
    this.checklist = checklistData || [];
    this.onUpdateCallback = onUpdateCallback;
    this.state = stateManager;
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

      const label = document.createElement('label');
      label.className = 'flex items-start gap-3 p-2.5 rounded-lg hover:bg-surface-bright/10 transition-colors cursor-pointer group border border-outline-variant/20';
      label.innerHTML = `
        <div class="relative flex items-center pt-0.5">
          <input type="checkbox" ${item.completed ? 'checked' : ''} class="w-4 h-4 rounded border-outline-variant bg-surface text-primary focus:ring-primary focus:ring-offset-surface-dim transition-colors" aria-label="Toggle ${item.task}">
        </div>
        <div class="flex flex-col flex-1">
          <span class="font-body-md text-body-md text-on-surface ${item.completed ? 'line-through opacity-70' : ''}">${item.task}</span>
          <div class="flex justify-between items-center mt-1">
            <span class="text-[10px] text-on-surface-variant font-label-caps uppercase tracking-wider">${item.category}</span>
            <span class="${item.completed ? 'bg-secondary/20 text-secondary border border-secondary/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'} text-[9px] px-1.5 py-0.5 rounded font-bold tracking-wider uppercase">${item.completed ? 'Fulfilled' : 'Pending'}</span>
          </div>
        </div>
      `;

      label.querySelector('input').addEventListener('change', (e) => {
        item.completed = e.target.checked;
        this.renderChecklist();
        if (this.onUpdateCallback) this.onUpdateCallback(this.checklist);
      });

      container.appendChild(label);
    });

    // Update dashboard dog-proofing / cable progress if state exists
    if (this.state) {
      this.state.setCableChecklist(this.checklist);
    }
  }

  getData() {
    return this.checklist;
  }
}
