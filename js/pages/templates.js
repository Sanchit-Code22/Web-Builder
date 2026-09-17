import { navigate } from '../app.js';
// We assume templateList is available or we will fetch it. If it doesn't exist yet, we'll mock it for now.
// Actually the prompt says: "Import templateList from '../data/templates.js'"
import { templateList } from '../data/templates.js';

export function render() {
  const name = localStorage.getItem('buildrush-participant-name') || 'Builder';

  let templatesHtml = '';
  if (templateList && templateList.length > 0) {
    templatesHtml = templateList.map(t => `
      <div class="template-card" data-id="${t.id}">
        <div class="template-preview" style="background: linear-gradient(135deg, ${t.colors?.[0] || '#333'}, ${t.colors?.[1] || '#111'});"></div>
        <div class="template-info">
          <h3>${t.name}</h3>
          <p>${t.description}</p>
          <span class="badge">Default Theme: ${t.defaultTheme || 'Dark'}</span>
        </div>
      </div>
    `).join('');
  } else {
    templatesHtml = `<p class="text-center text-muted">No templates available.</p>`;
  }

  return `
    <div class="page-wrapper page-transition-in">
      <div class="page-bg"></div>
      <div class="container">
        
        <header class="page-header" style="position: relative;">
          <div style="position: absolute; top: 0; right: 0; padding: 8px 16px; background: rgba(255,255,255,0.1); border-radius: 20px; font-size: 0.9rem; backdrop-filter: blur(4px);">
            👋 Ready, ${name}!
          </div>
          <h1 class="page-title">Choose Your Starting Template</h1>
          <p class="page-subtitle">Select a base layout. You can fully customize themes, content, and structure inside the builder.</p>
        </header>

        <div class="templates-grid">
          ${templatesHtml}
        </div>

      </div>
    </div>
  `;
}

export function init() {
  const cards = document.querySelectorAll('.template-card');
  
  const handleSelect = (e) => {
    const card = e.currentTarget;
    const templateId = card.getAttribute('data-id');
    if (templateId) {
      localStorage.setItem('buildrush-selected-template', templateId);
      navigate('#builder');
    }
  };

  cards.forEach(card => card.addEventListener('click', handleSelect));

  return () => {
    cards.forEach(card => card.removeEventListener('click', handleSelect));
  };
}
