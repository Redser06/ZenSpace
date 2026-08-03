/* Mood Board & Theme Selector Module */

export class MoodboardManager {
  constructor(themesData, currentThemeId, onThemeSelectCallback) {
    this.themes = themesData || [];
    this.activeThemeId = currentThemeId || 'walnut-minimalist';
    this.onThemeSelectCallback = onThemeSelectCallback;
    this.initUI();
  }

  initUI() {
    const container = document.getElementById('moodboardContainer');
    if (!container) return;

    container.innerHTML = '';

    this.themes.forEach(theme => {
      const isSelected = theme.id === this.activeThemeId;
      const card = document.createElement('div');
      card.className = `theme-card ${isSelected ? 'active-theme' : ''}`;
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3 style="font-family:var(--font-heading); font-size:1.15rem; font-weight:700;">${theme.name}</h3>
          ${isSelected ? '<span class="badge badge-purple">Active Theme</span>' : ''}
        </div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.35rem; line-height:1.4;">${theme.description}</p>
        
        <div class="palette-swatches">
          <div class="swatch" style="background:${theme.bg};" title="Background"></div>
          <div class="swatch" style="background:${theme.accent};" title="Primary Accent"></div>
          <div class="swatch" style="background:#2d3748;" title="Hardware finish"></div>
          <div class="swatch" style="background:#10b981;" title="Biophilic accent"></div>
        </div>

        <div style="font-size:0.8rem; font-weight:600; color:var(--accent-secondary);">Desk Finish: ${theme.deskFinish}</div>
      `;

      card.addEventListener('click', () => {
        this.activeThemeId = theme.id;
        this.initUI();
        if (this.onThemeSelectCallback) this.onThemeSelectCallback(theme);
      });

      container.appendChild(card);
    });
  }

  getActiveTheme() {
    return this.themes.find(t => t.id === this.activeThemeId) || this.themes[0];
  }
}
