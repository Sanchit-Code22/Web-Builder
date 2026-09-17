import { projectState } from '../state/projectState.js';
import { getCurrentParticipantId } from '../utils/firebaseHelpers.js';
import { navigate } from '../app.js';
import { renderHeroSection, renderAboutSection, renderEventsSection, renderScheduleSection, renderGallerySection, renderContactSection, renderFooterSection, renderNavbarSection, renderButtonBlockSection, renderCustomImageSection, renderBlankSection } from './builder.js';

export function render() {
    return `
        <div id="preview-container">
            <button id="btn-back-builder" style="position:fixed; top:20px; right:20px; z-index:9999; padding:10px 20px; background:#000; color:#fff; border:1px solid #333; border-radius:6px; cursor:pointer; font-weight:bold;">Back to Editor</button>
            <div id="preview-canvas-wrapper" class="canvas-wrapper"></div>
        </div>
    `;
}

export function init() {
    const participantId = getCurrentParticipantId();
    if (!participantId) {
        navigate('register');
        return;
    }

    // Initialize or load state
    const hasLocal = projectState.restoreLocal(participantId);
    if (!hasLocal && !projectState.getState()) {
        const templateId = localStorage.getItem('buildrush-selected-template') || 'modern';
        projectState.initFromTemplate(templateId, participantId);
    }

    renderPreview();

    document.getElementById('btn-back-builder').addEventListener('click', () => {
        navigate('builder');
    });

    return () => {};
}

function renderPreview() {
    const wrapper = document.getElementById('preview-canvas-wrapper');
    const state = projectState.getState();
    if (!state) return;

    // Apply theme
    const colors = projectState.getEffectiveColors();
    wrapper.style.setProperty('--theme-primary', colors.primary);
    wrapper.style.setProperty('--theme-secondary', colors.secondary);
    wrapper.style.setProperty('--theme-bg', colors.background);
    wrapper.style.setProperty('--theme-text', colors.text);
    wrapper.style.setProperty('--theme-btn-bg', colors.button);
    
    // Base tokens from theme
    const themeTokens = projectState.getActiveTheme().tokens;
    for (const [key, value] of Object.entries(themeTokens)) {
        if (!colors[key.replace('--theme-', '')]) {
            wrapper.style.setProperty(key, value);
        }
    }

    wrapper.className = `canvas-wrapper typo-${state.typography}`;

    const sectionsHtml = projectState.getSections().map(section => {
        let content = '';
        switch (section.type) {
            case 'hero': content = renderHeroSection(section); break;
            case 'about': content = renderAboutSection(section); break;
            case 'events': content = renderEventsSection(section); break;
            case 'schedule': content = renderScheduleSection(section); break;
            case 'gallery': content = renderGallerySection(section); break;
            case 'contact': content = renderContactSection(section); break;
            case 'footer': content = renderFooterSection(section); break;
            case 'navbar': content = renderNavbarSection(section); break;
            case 'buttonBlock': content = renderButtonBlockSection(section); break;
            case 'customImage': content = renderCustomImageSection(section); break;
            case 'blank': content = renderBlankSection(section); break;
        }
        return `<div class="canvas-section-wrapper" data-section-id="${section.id}">${content}</div>`;
    }).join('');

    wrapper.innerHTML = sectionsHtml;
}
