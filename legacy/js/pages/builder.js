import { projectState } from '../state/projectState.js';
import { timerManager } from '../state/timerManager.js';
import { themes } from '../data/themes.js';
import { getCurrentParticipantId, saveProject, submitProject, isSubmitted } from '../utils/firebaseHelpers.js';
import { navigate } from '../app.js';
import { getImageById, imageCategories, allImages } from '../data/imageGallery.js';
import { sectionTypes } from '../data/defaultSections.js';

// Expose projectState globally for inline HTML event handlers (onclick, onchange)
window.projectState = projectState;
let unsubscribeState = null;
let unsubscribeTimer = null;
let unsubscribeSelection = null;

export function render() {
    return `
        <div class="builder-layout">
            <header class="builder-toolbar">
                <div class="toolbar-left">
                    <div class="builder-logo">Build<span>Rush</span></div>
                </div>
                <div class="toolbar-center">
                    <div id="timer-display" class="timer-display">30:00</div>
                    <span id="save-status" class="save-status">Saved</span>
                </div>
                <div class="toolbar-right">
                    <button id="btn-preview" class="btn btn-secondary">Preview</button>
                    <button id="btn-save" class="btn btn-secondary">Save</button>
                    <button id="btn-submit" class="btn btn-primary">Submit Project</button>
                </div>
            </header>

            <div class="builder-workspace">
                <aside class="left-panel">
                    <div class="panel-header">Components</div>
                    <div class="panel-content" id="components-list">
                        <!-- Component items will go here -->
                    </div>
                    <div class="panel-header" style="margin-top: 16px;">Page Sections</div>
                    <div class="panel-content" id="sections-list" style="padding-top: 0;">
                        <!-- Added sections will go here -->
                    </div>
                </aside>

                <main class="canvas-container" id="canvas-container">
                    <div class="canvas-wrapper" id="canvas-wrapper">
                        <!-- Canvas content injected here -->
                    </div>
                </main>

                <aside class="right-panel">
                    <div class="panel-header" id="property-header">Properties</div>
                    <div class="panel-content" id="property-editor">
                        <!-- Contextual properties -->
                    </div>
                </aside>
            </div>
            
            <div id="image-modal" class="modal-overlay" style="display: none;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Select Image</h3>
                        <button id="close-modal" class="btn btn-secondary">Close</button>
                    </div>
                    <div class="modal-body" id="modal-gallery">
                        <!-- Images -->
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function init() {
    let participantId = getCurrentParticipantId();
    if (!participantId) {
        // Auto-create guest session if accessing builder directly
        const guestId = 'builder-session-' + Date.now();
        localStorage.setItem('buildrush-current-participant', guestId);
        localStorage.setItem('buildrush-participant-name', 'Builder Guest');
        participantId = guestId;
    }

    if (isSubmitted(participantId)) {
        navigate('submitted');
        return;
    }

    // Initialize Project
    const hasLocal = projectState.restoreLocal(participantId);
    if (!hasLocal || !projectState.getState()) {
        const templateId = localStorage.getItem('buildrush-selected-template') || 'modern';
        projectState.initFromTemplate(templateId, participantId);
    }

    // Setup UI
    setupComponentPanel();
    setupCanvas();
    setupPropertiesPanel();
    setupImageModal();

    // Setup Listeners
    unsubscribeState = projectState.onChange(() => {
        updateCanvas();
        updateSectionsList();
        updatePropertyEditor();
    });

    unsubscribeSelection = projectState.onSelectionChange(() => {
        updateCanvasSelection();
        updatePropertyEditor();
        updateSectionsList();
    });

    // Initial render
    updateCanvas();
    updateSectionsList();
    updatePropertyEditor();

    // Timer
    timerManager.start(participantId);
    unsubscribeTimer = timerManager.onChange((remaining, formatted) => {
        const timerEl = document.getElementById('timer-display');
        if (timerEl) {
            timerEl.textContent = formatted;
            if (timerManager.isCritical()) {
                timerEl.className = 'timer-display timer-critical';
            } else if (timerManager.isWarning()) {
                timerEl.className = 'timer-display timer-warning';
            } else {
                timerEl.className = 'timer-display';
            }
        }
    });

    timerManager.onExpire(async () => {
        alert('Time is up! Auto-submitting project.');
        await submitProject(participantId, projectState.getState());
        navigate('submitted');
    });

    // Toolbar actions
    document.getElementById('btn-save').addEventListener('click', async () => {
        const status = document.getElementById('save-status');
        status.textContent = 'Saving...';
        await saveProject(participantId, projectState.getState());
        status.textContent = 'Saved';
        setTimeout(() => status.textContent = '', 2000);
    });

    document.getElementById('btn-preview').addEventListener('click', () => {
        navigate('preview');
    });

    document.getElementById('btn-submit').addEventListener('click', async () => {
        if (confirm('Are you sure you want to submit? You cannot make changes after submitting.')) {
            await submitProject(participantId, projectState.getState());
            navigate('submitted');
        }
    });

    // Auto save every 30s
    const autoSaveInterval = setInterval(() => {
        saveProject(participantId, projectState.getState());
    }, 30000);

    return () => {
        if (unsubscribeState) unsubscribeState();
        if (unsubscribeTimer) unsubscribeTimer();
        if (unsubscribeSelection) unsubscribeSelection();
        timerManager.stop();
        clearInterval(autoSaveInterval);
    };
}

// --- Left Panel: Components & Sections ---

function setupComponentPanel() {
    const componentsList = document.getElementById('components-list');
    componentsList.innerHTML = sectionTypes.map(st => `
        <div class="component-item" data-type="${st.type}">
            <span class="component-icon">${st.icon}</span>
            <span>${st.name}</span>
        </div>
    `).join('');

    componentsList.addEventListener('click', (e) => {
        const item = e.target.closest('.component-item');
        if (item) {
            const type = item.getAttribute('data-type');
            projectState.addSection(type);
        }
    });
}

function updateSectionsList() {
    const list = document.getElementById('sections-list');
    const sections = projectState.getSections();
    const selectedId = projectState.selectedSectionId;
    
    list.innerHTML = sections.map(s => {
        const st = sectionTypes.find(t => t.type === s.type);
        return `
        <div class="section-list-item ${s.id === selectedId ? 'selected' : ''}" data-id="${s.id}">
            <div>${st ? st.icon : ''} ${st ? st.name : s.type}</div>
            <div class="section-actions">
                <button class="action-btn up" title="Move Up">↑</button>
                <button class="action-btn down" title="Move Down">↓</button>
                <button class="action-btn delete" title="Delete">✕</button>
            </div>
        </div>
    `}).join('');

    list.onclick = (e) => {
        const item = e.target.closest('.section-list-item');
        if (!item) return;
        const id = item.getAttribute('data-id');

        if (e.target.classList.contains('up')) {
            projectState.moveSectionUp(id);
        } else if (e.target.classList.contains('down')) {
            projectState.moveSectionDown(id);
        } else if (e.target.classList.contains('delete')) {
            projectState.removeSection(id);
        } else {
            projectState.selectSection(id);
        }
    };
}

// --- Canvas Rendering ---

function setupCanvas() {
    const wrapper = document.getElementById('canvas-wrapper');
    wrapper.addEventListener('click', (e) => {
        const sectionWrapper = e.target.closest('.canvas-section-wrapper');
        if (sectionWrapper) {
            projectState.selectSection(sectionWrapper.getAttribute('data-section-id'));
        } else {
            projectState.selectSection(null);
        }
    });
}

function updateCanvas() {
    const wrapper = document.getElementById('canvas-wrapper');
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
        const isSelected = projectState.selectedSectionId === section.id;
        return `
            <div class="canvas-section-wrapper ${isSelected ? 'selected' : ''}" data-section-id="${section.id}">
                ${content}
                <div class="section-overlay-controls">
                    <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); projectState.moveSectionUp('${section.id}')">↑</button>
                    <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); projectState.moveSectionDown('${section.id}')">↓</button>
                    <button class="btn btn-danger btn-sm" onclick="event.stopPropagation(); projectState.removeSection('${section.id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');

    wrapper.innerHTML = sectionsHtml;
}

function updateCanvasSelection() {
    const wrapper = document.getElementById('canvas-wrapper');
    const sections = wrapper.querySelectorAll('.canvas-section-wrapper');
    sections.forEach(s => {
        if (s.getAttribute('data-section-id') === projectState.selectedSectionId) {
            s.classList.add('selected');
            s.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            s.classList.remove('selected');
        }
    });
}

// Section Renderers
export function renderNavbarSection(section) {
    const logoImg = section.logoImage ? getImageById(section.logoImage) : null;
    const links = section.links || [];
    return `
        <header class="navbar-section ${section.sticky ? 'sticky-nav' : ''}">
            <a href="#" class="navbar-brand">
                ${logoImg ? `<img src="${logoImg.url}" alt="Logo" class="navbar-logo-img">` : ''}
                <span>${section.brandName || 'Brand'}</span>
            </a>
            <ul class="navbar-links">
                ${links.map(l => `<li><a href="${l.url || '#'}">${l.text}</a></li>`).join('')}
            </ul>
            ${section.ctaText ? `<a href="${section.ctaUrl || '#'}" class="theme-btn-primary" style="padding: 0.5rem 1.2rem; font-size: 0.9rem;">${section.ctaText}</a>` : ''}
        </header>
    `;
}

export function renderHeroSection(section) {
    const bgUrl = getImageById(section.backgroundImage)?.url || '';
    return `
        <section class="hero-section hero-layout-${section.layout}" style="background-image: url('${bgUrl}')">
            <div class="hero-overlay" style="opacity: ${section.overlayOpacity}"></div>
            <div class="hero-content">
                <h1>${section.title || ''}</h1>
                <p>${section.tagline || ''}</p>
                ${section.ctaText ? `<button class="theme-btn-primary">${section.ctaText}</button>` : ''}
            </div>
        </section>
    `;
}

export function renderAboutSection(section) {
    return `
        <section class="about-section section-padding">
            <h2>${section.title || ''}</h2>
            <div class="about-content about-align-${section.alignment}">
                <p>${section.text || ''}</p>
            </div>
        </section>
    `;
}

export function renderEventsSection(section) {
    const cards = section.cards || [];
    return `
        <section class="events-section section-padding">
            <h2>${section.title || ''}</h2>
            <div class="events-grid">
                ${cards.map(c => `
                    <div class="event-card card-style-${section.cardStyle}">
                        <div class="icon">${c.icon}</div>
                        <h3>${c.title}</h3>
                        <p>${c.description}</p>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

export function renderScheduleSection(section) {
    const entries = section.entries || [];
    return `
        <section class="schedule-section section-padding">
            <h2>${section.title || ''}</h2>
            <div class="schedule-list">
                ${entries.map(e => `
                    <div class="schedule-entry">
                        <div class="schedule-time">${e.time}</div>
                        <div class="schedule-details">
                            <h4>${e.event}</h4>
                            <p>${e.venue}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

export function renderGallerySection(section) {
    const images = section.images || [];
    return `
        <section class="gallery-section section-padding">
            <h2>${section.title || ''}</h2>
            <div class="gallery-grid-canvas">
                ${images.map(id => {
                    const img = getImageById(id);
                    return img ? `<div class="gallery-image-wrapper"><img src="${img.url}" alt="${img.alt}"></div>` : '';
                }).join('')}
            </div>
        </section>
    `;
}

export function renderButtonBlockSection(section) {
    const buttons = section.buttons || [];
    return `
        <section class="button-block-section">
            ${section.title ? `<h3 style="text-align: ${section.alignment || 'center'}; margin-bottom: 1.5rem;">${section.title}</h3>` : ''}
            <div class="button-group align-${section.alignment || 'center'}">
                ${buttons.map(b => `
                    <a href="${b.url || '#'}" class="theme-btn-${b.style || 'primary'}">
                        ${b.icon ? `<span>${b.icon}</span>` : ''}
                        <span>${b.text}</span>
                    </a>
                `).join('')}
            </div>
        </section>
    `;
}

export function renderCustomImageSection(section) {
    const img = getImageById(section.image);
    return `
        <section class="custom-image-section">
            ${section.title ? `<h2>${section.title}</h2>` : ''}
            ${img ? `
                <div class="custom-image-wrapper fit-${section.aspectRatio || 'cover'}" style="max-height: ${section.maxHeight || 500}px">
                    ${section.link ? `<a href="${section.link}" target="_blank">` : ''}
                    <img src="${img.url}" alt="${img.alt || 'Uploaded Image'}">
                    ${section.link ? `</a>` : ''}
                </div>
            ` : `
                <div class="custom-image-wrapper" style="padding: 3rem; background: rgba(255,255,255,0.05); border: 2px dashed var(--theme-border);">
                    <p style="margin: 0; color: var(--theme-text-secondary);">📷 No image selected. Click "Upload / Select Picture" in the properties panel on the right.</p>
                </div>
            `}
            ${section.caption ? `<p style="margin-top: 1rem; font-style: italic; color: var(--theme-text-secondary);">${section.caption}</p>` : ''}
        </section>
    `;
}

export function renderBlankSection(section) {
    const img = section.image ? getImageById(section.image) : null;
    return `
        <section class="blank-section padding-${section.padding || 'normal'}">
            ${section.title ? `<h2>${section.title}</h2>` : ''}
            ${img ? `
                <div style="margin-bottom: 2rem; border-radius: 8px; overflow: hidden; max-height: 400px;">
                    <img src="${img.url}" alt="Custom Image" style="width: 100%; height: auto; display: block; object-fit: cover;">
                </div>
            ` : ''}
            ${section.content ? `<div class="blank-content">${section.content}</div>` : ''}
            ${section.buttonText ? `
                <div style="margin-top: 2rem;">
                    <a href="${section.buttonUrl || '#'}" class="theme-btn-primary">${section.buttonText}</a>
                </div>
            ` : ''}
        </section>
    `;
}

export function renderContactSection(section) {
    return `
        <section class="contact-section section-padding">
            <h2>${section.title || ''}</h2>
            <div class="contact-info">
                ${section.email ? `
                    <div class="contact-item">
                        <div class="contact-item-icon">✉️</div>
                        <p>${section.email}</p>
                    </div>
                ` : ''}
                ${section.venue ? `
                    <div class="contact-item">
                        <div class="contact-item-icon">📍</div>
                        <p>${section.venue}</p>
                    </div>
                ` : ''}
                ${section.social ? `
                    <div class="contact-item">
                        <div class="contact-item-icon">🌐</div>
                        <p>${section.social}</p>
                    </div>
                ` : ''}
            </div>
        </section>
    `;
}

export function renderFooterSection(section) {
    return `
        <footer class="footer-section">
            <div class="footer-content">
                <h3>${section.festivalName || ''}</h3>
                <p>${section.email || ''}</p>
            </div>
            <div class="footer-bottom">
                ${section.copyright || ''}
            </div>
        </footer>
    `;
}


// --- Right Panel: Property Editor ---

function setupPropertiesPanel() {
    const editor = document.getElementById('property-editor');
    
    // Event delegation for inputs
    editor.addEventListener('input', (e) => {
        if (!e.target.hasAttribute('data-prop')) return;
        const sectionId = projectState.selectedSectionId;
        const prop = e.target.getAttribute('data-prop');
        let val = e.target.value;
        
        if (e.target.type === 'range') val = parseFloat(val);

        if (sectionId) {
            projectState.updateSection(sectionId, { [prop]: val });
        }
    });
}

function updatePropertyEditor() {
    const editor = document.getElementById('property-editor');
    const header = document.getElementById('property-header');
    const section = projectState.getSelectedSection();

    if (!section) {
        header.textContent = 'Global Styles';
        editor.innerHTML = renderGlobalProperties();
        bindGlobalProperties(editor);
        return;
    }

    header.textContent = `${section.type.charAt(0).toUpperCase() + section.type.slice(1)} Settings`;
    
    let html = '';
    switch (section.type) {
        case 'hero':
            html = `
                <div class="form-group">
                    <label>Layout</label>
                    <select class="form-control" data-prop="layout">
                        <option value="centered" ${section.layout === 'centered' ? 'selected' : ''}>Centered</option>
                        <option value="left" ${section.layout === 'left' ? 'selected' : ''}>Left Align</option>
                        <option value="split" ${section.layout === 'split' ? 'selected' : ''}>Split 50/50</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Tagline</label>
                    <textarea class="form-control" data-prop="tagline">${section.tagline || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>CTA Button Text</label>
                    <input type="text" class="form-control" data-prop="ctaText" value="${section.ctaText || ''}">
                </div>
                <div class="form-group">
                    <label>Background Image</label>
                    <button class="btn btn-secondary" onclick="window.openImagePicker('${section.id}', 'hero')">Change Image</button>
                </div>
                <div class="form-group">
                    <label>Overlay Opacity</label>
                    <input type="range" class="form-control" data-prop="overlayOpacity" min="0" max="1" step="0.1" value="${section.overlayOpacity}">
                </div>
            `;
            break;
        case 'about':
            html = `
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Content</label>
                    <textarea class="form-control" data-prop="text" style="min-height:200px">${section.text || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Text Alignment</label>
                    <select class="form-control" data-prop="alignment">
                        <option value="left" ${section.alignment === 'left' ? 'selected' : ''}>Left</option>
                        <option value="center" ${section.alignment === 'center' ? 'selected' : ''}>Center</option>
                        <option value="justify" ${section.alignment === 'justify' ? 'selected' : ''}>Justify</option>
                    </select>
                </div>
            `;
            break;
        case 'events':
            html = `
                <div class="form-group">
                    <label>Section Title</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Card Style</label>
                    <select class="form-control" data-prop="cardStyle">
                        <option value="standard" ${section.cardStyle === 'standard' ? 'selected' : ''}>Standard</option>
                        <option value="rounded" ${section.cardStyle === 'rounded' ? 'selected' : ''}>Rounded</option>
                        <option value="glass" ${section.cardStyle === 'glass' ? 'selected' : ''}>Glassmorphism</option>
                        <option value="highlight" ${section.cardStyle === 'highlight' ? 'selected' : ''}>Highlight</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Cards</label>
                    <div class="sub-item-list">
                        ${(section.cards || []).map((card, i) => `
                            <div class="sub-item">
                                <div class="sub-item-header">
                                    <span>Card ${i+1}</span>
                                    <button class="action-btn delete" onclick="projectState.removeEventCard('${section.id}', ${i})">✕</button>
                                </div>
                                <input type="text" class="form-control" placeholder="Icon (Emoji)" value="${card.icon}" onchange="projectState.updateEventCard('${section.id}', ${i}, {icon: this.value})" style="margin-bottom:8px">
                                <input type="text" class="form-control" placeholder="Title" value="${card.title}" onchange="projectState.updateEventCard('${section.id}', ${i}, {title: this.value})" style="margin-bottom:8px">
                                <textarea class="form-control" placeholder="Description" onchange="projectState.updateEventCard('${section.id}', ${i}, {description: this.value})">${card.description}</textarea>
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn btn-secondary" style="margin-top:8px" onclick="projectState.addEventCard('${section.id}')">+ Add Card</button>
                </div>
            `;
            break;
        case 'schedule':
            html = `
                <div class="form-group">
                    <label>Section Title</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Schedule Entries</label>
                    <div class="sub-item-list">
                        ${(section.entries || []).map((entry, i) => `
                            <div class="sub-item">
                                <div class="sub-item-header">
                                    <span>Entry ${i+1}</span>
                                    <button class="action-btn delete" onclick="projectState.removeScheduleEntry('${section.id}', ${i})">✕</button>
                                </div>
                                <input type="text" class="form-control" placeholder="Time" value="${entry.time}" onchange="projectState.updateScheduleEntry('${section.id}', ${i}, {time: this.value})" style="margin-bottom:8px">
                                <input type="text" class="form-control" placeholder="Event Name" value="${entry.event}" onchange="projectState.updateScheduleEntry('${section.id}', ${i}, {event: this.value})" style="margin-bottom:8px">
                                <input type="text" class="form-control" placeholder="Venue" value="${entry.venue}" onchange="projectState.updateScheduleEntry('${section.id}', ${i}, {venue: this.value})">
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn btn-secondary" style="margin-top:8px" onclick="projectState.addScheduleEntry('${section.id}')">+ Add Entry</button>
                </div>
            `;
            break;
        case 'gallery':
            html = `
                <div class="form-group">
                    <label>Section Title</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Images</label>
                    <div class="sub-item-list">
                        ${(section.images || []).map((imgId, i) => {
                            const img = getImageById(imgId);
                            return `
                            <div class="sub-item" style="display:flex; align-items:center; gap:10px;">
                                <img src="${img?.thumb || ''}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;">
                                <span style="flex:1; font-size:0.8rem; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${img?.alt || imgId}</span>
                                <button class="action-btn delete" onclick="projectState.removeGalleryImage('${section.id}', '${imgId}')">✕</button>
                            </div>
                        `}).join('')}
                    </div>
                    <button class="btn btn-secondary" style="margin-top:8px" onclick="window.openImagePicker('${section.id}', 'gallery')">+ Add Image</button>
                </div>
            `;
            break;
        case 'contact':
            html = `
                <div class="form-group">
                    <label>Section Title</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="text" class="form-control" data-prop="email" value="${section.email || ''}">
                </div>
                <div class="form-group">
                    <label>Venue / Address</label>
                    <input type="text" class="form-control" data-prop="venue" value="${section.venue || ''}">
                </div>
                <div class="form-group">
                    <label>Social Handle</label>
                    <input type="text" class="form-control" data-prop="social" value="${section.social || ''}">
                </div>
            `;
            break;
        case 'navbar':
            html = `
                <div class="form-group">
                    <label>Brand Name</label>
                    <input type="text" class="form-control" data-prop="brandName" value="${section.brandName || ''}">
                </div>
                <div class="form-group">
                    <label>Brand Logo Image</label>
                    <button class="btn btn-secondary" onclick="window.openImagePicker('${section.id}', 'navbarLogo')">
                        ${section.logoImage ? 'Change Logo Image' : 'Select / Upload Logo'}
                    </button>
                    ${section.logoImage ? `<button class="btn btn-danger btn-sm" style="margin-left:8px;" onclick="projectState.updateSection('${section.id}', {logoImage: ''})">Remove Logo</button>` : ''}
                </div>
                <div class="form-group">
                    <label>Sticky Navbar</label>
                    <select class="form-control" data-prop="sticky">
                        <option value="true" ${section.sticky ? 'selected' : ''}>Yes (Fixed to Top)</option>
                        <option value="false" ${!section.sticky ? 'selected' : ''}>No (Scrolls with page)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Nav Links</label>
                    <div class="sub-item-list">
                        ${(section.links || []).map((link, i) => `
                            <div class="sub-item">
                                <div class="sub-item-header">
                                    <span>Link ${i+1}</span>
                                    <button class="action-btn delete" onclick="projectState.removeNavbarLink('${section.id}', ${i})">✕</button>
                                </div>
                                <input type="text" class="form-control" placeholder="Label (e.g. Home)" value="${link.text}" onchange="projectState.updateNavbarLink('${section.id}', ${i}, {text: this.value})" style="margin-bottom:8px">
                                <input type="text" class="form-control" placeholder="Target Link / URL (e.g. #events)" value="${link.url}" onchange="projectState.updateNavbarLink('${section.id}', ${i}, {url: this.value})">
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn btn-secondary" style="margin-top:8px" onclick="projectState.addNavbarLink('${section.id}')">+ Add Nav Link</button>
                </div>
                <div class="form-group">
                    <label>CTA Button Label</label>
                    <input type="text" class="form-control" data-prop="ctaText" value="${section.ctaText || ''}">
                </div>
                <div class="form-group">
                    <label>CTA Button URL</label>
                    <input type="text" class="form-control" data-prop="ctaUrl" value="${section.ctaUrl || ''}">
                </div>
            `;
            break;
        case 'buttonBlock':
            html = `
                <div class="form-group">
                    <label>Section Title (Optional)</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Alignment</label>
                    <select class="form-control" data-prop="alignment">
                        <option value="center" ${section.alignment === 'center' ? 'selected' : ''}>Centered</option>
                        <option value="left" ${section.alignment === 'left' ? 'selected' : ''}>Left Align</option>
                        <option value="right" ${section.alignment === 'right' ? 'selected' : ''}>Right Align</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Custom Buttons</label>
                    <div class="sub-item-list">
                        ${(section.buttons || []).map((btn, i) => `
                            <div class="sub-item">
                                <div class="sub-item-header">
                                    <span>Button ${i+1}</span>
                                    <button class="action-btn delete" onclick="projectState.removeCustomButton('${section.id}', ${i})">✕</button>
                                </div>
                                <input type="text" class="form-control" placeholder="Button Text" value="${btn.text}" onchange="projectState.updateCustomButton('${section.id}', ${i}, {text: this.value})" style="margin-bottom:8px">
                                <input type="text" class="form-control" placeholder="URL Link (# or https://)" value="${btn.url}" onchange="projectState.updateCustomButton('${section.id}', ${i}, {url: this.value})" style="margin-bottom:8px">
                                <div style="display:flex; gap:8px;">
                                    <select class="form-control" onchange="projectState.updateCustomButton('${section.id}', ${i}, {style: this.value})">
                                        <option value="primary" ${btn.style === 'primary' ? 'selected' : ''}>Primary</option>
                                        <option value="secondary" ${btn.style === 'secondary' ? 'selected' : ''}>Secondary</option>
                                        <option value="outline" ${btn.style === 'outline' ? 'selected' : ''}>Outline</option>
                                        <option value="glass" ${btn.style === 'glass' ? 'selected' : ''}>Glassmorphism</option>
                                    </select>
                                    <input type="text" class="form-control" placeholder="Emoji/Icon" value="${btn.icon || ''}" onchange="projectState.updateCustomButton('${section.id}', ${i}, {icon: this.value})">
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn btn-secondary" style="margin-top:8px" onclick="projectState.addCustomButton('${section.id}')">+ Add Button</button>
                </div>
            `;
            break;
        case 'customImage':
            html = `
                <div class="form-group">
                    <label>Section Title (Optional)</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Picture</label>
                    <button class="btn btn-secondary" style="width:100%;" onclick="window.openImagePicker('${section.id}', 'customImage')">
                        📷 Upload / Select Picture
                    </button>
                </div>
                <div class="form-group">
                    <label>Image Caption / Subtitle</label>
                    <input type="text" class="form-control" data-prop="caption" value="${section.caption || ''}">
                </div>
                <div class="form-group">
                    <label>Clickable URL Link (Optional)</label>
                    <input type="text" class="form-control" data-prop="link" value="${section.link || ''}">
                </div>
                <div class="form-group">
                    <label>Display Fit</label>
                    <select class="form-control" data-prop="aspectRatio">
                        <option value="cover" ${section.aspectRatio === 'cover' ? 'selected' : ''}>Cover Container</option>
                        <option value="contain" ${section.aspectRatio === 'contain' ? 'selected' : ''}>Contain Entire Picture</option>
                    </select>
                </div>
            `;
            break;
        case 'blank':
            html = `
                <div class="form-group">
                    <label>Block Title (Optional)</label>
                    <input type="text" class="form-control" data-prop="title" value="${section.title || ''}">
                </div>
                <div class="form-group">
                    <label>Custom Text / HTML Content</label>
                    <textarea class="form-control" data-prop="content" style="min-height:160px">${section.content || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Custom Picture (Optional)</label>
                    <button class="btn btn-secondary" onclick="window.openImagePicker('${section.id}', 'blankImage')">
                        ${section.image ? 'Change Picture' : 'Upload / Select Picture'}
                    </button>
                    ${section.image ? `<button class="btn btn-danger btn-sm" style="margin-left:8px;" onclick="projectState.updateSection('${section.id}', {image: ''})">Remove Picture</button>` : ''}
                </div>
                <div class="form-group">
                    <label>Button Label (Optional)</label>
                    <input type="text" class="form-control" data-prop="buttonText" value="${section.buttonText || ''}">
                </div>
                <div class="form-group">
                    <label>Button URL</label>
                    <input type="text" class="form-control" data-prop="buttonUrl" value="${section.buttonUrl || ''}">
                </div>
                <div class="form-group">
                    <label>Block Padding</label>
                    <select class="form-control" data-prop="padding">
                        <option value="compact" ${section.padding === 'compact' ? 'selected' : ''}>Compact</option>
                        <option value="normal" ${section.padding === 'normal' ? 'selected' : ''}>Normal</option>
                        <option value="large" ${section.padding === 'large' ? 'selected' : ''}>Large</option>
                    </select>
                </div>
            `;
            break;
        case 'footer':
            html = `
                <div class="form-group">
                    <label>Festival / Brand Name</label>
                    <input type="text" class="form-control" data-prop="festivalName" value="${section.festivalName || ''}">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="text" class="form-control" data-prop="email" value="${section.email || ''}">
                </div>
                <div class="form-group">
                    <label>Copyright Text</label>
                    <input type="text" class="form-control" data-prop="copyright" value="${section.copyright || ''}">
                </div>
            `;
            break;
    }
    
    editor.innerHTML = html;
}

function renderGlobalProperties() {
    const state = projectState.getState() || {};
    const activeThemeId = state.themeId || 'ocean';
    const typography = state.typography || 'modern';
    
    const themeHtml = Object.values(themes).map(t => `
        <button class="theme-btn ${t.id === activeThemeId ? 'active' : ''}" data-theme="${t.id}">
            <span>${t.name}</span>
            <div class="theme-preview-colors">
                <div class="color-swatch" style="background:${t.preview.primary}"></div>
                <div class="color-swatch" style="background:${t.preview.secondary}"></div>
                <div class="color-swatch" style="background:${t.preview.bg}"></div>
            </div>
        </button>
    `).join('');

    return `
        <div class="form-group">
            <label>Theme Preset</label>
            <div class="theme-grid">
                ${themeHtml}
            </div>
        </div>
        <div class="form-group" style="margin-top:24px">
            <label>Typography Preset</label>
            <div class="typography-grid">
                <button class="typo-btn ${typography === 'modern' ? 'active' : ''}" data-typo="modern" style="font-family:'Inter', sans-serif">Modern (Inter)</button>
                <button class="typo-btn ${typography === 'bold' ? 'active' : ''}" data-typo="bold" style="font-family:'Bebas Neue', sans-serif">Bold (Bebas Neue)</button>
                <button class="typo-btn ${typography === 'futuristic' ? 'active' : ''}" data-typo="futuristic" style="font-family:'Orbitron', sans-serif">Futuristic (Orbitron)</button>
                <button class="typo-btn ${typography === 'elegant' ? 'active' : ''}" data-typo="elegant" style="font-family:'Playfair Display', serif">Elegant (Playfair)</button>
            </div>
        </div>
    `;
}

function bindGlobalProperties(editor) {
    editor.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            projectState.setTheme(btn.getAttribute('data-theme'));
        });
    });
    editor.querySelectorAll('.typo-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            projectState.setTypography(btn.getAttribute('data-typo'));
        });
    });
}

// --- Image Picker Modal ---

function setupImageModal() {
    window.openImagePicker = (sectionId, type) => {
        const modal = document.getElementById('image-modal');
        const gallery = document.getElementById('modal-gallery');
        
        let html = `
            <div style="background: rgba(59, 130, 246, 0.1); border: 2px dashed var(--builder-primary); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
                <h4 style="margin-top:0; color: white;">📤 Upload Your Own Picture</h4>
                <p style="font-size: 0.85rem; color: var(--builder-text-muted); margin-bottom: 12px;">Select any image file from your computer or phone</p>
                <input type="file" id="user-image-upload-input" accept="image/*" style="display: none;">
                <button class="btn btn-primary" onclick="document.getElementById('user-image-upload-input').click()">Choose Image File</button>
            </div>
            <h4 style="margin: 16px 0 8px 0; color:var(--builder-text)">Or Choose from Stock Gallery:</h4>
        `;
        
        imageCategories.forEach(cat => {
            html += `
                <h5 style="margin: 16px 0 8px 0; color:var(--builder-text)">${cat.icon} ${cat.name}</h5>
                <div class="gallery-grid">
                    ${cat.images.map(img => `
                        <div class="gallery-item" onclick="window.selectImage('${sectionId}', '${type}', '${img.id}')">
                            <img src="${img.thumb}" alt="${img.alt}">
                        </div>
                    `).join('')}
                </div>
            `;
        });
        gallery.innerHTML = html;

        // Attach upload file listener
        const uploadInput = document.getElementById('user-image-upload-input');
        if (uploadInput) {
            uploadInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const dataUrl = event.target.result;
                        window.selectImage(sectionId, type, dataUrl);
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        modal.style.display = 'flex';
    };

    window.selectImage = (sectionId, type, imageId) => {
        if (type === 'hero') {
            projectState.updateSection(sectionId, { backgroundImage: imageId });
        } else if (type === 'customImage') {
            projectState.updateSection(sectionId, { image: imageId });
        } else if (type === 'blankImage') {
            projectState.updateSection(sectionId, { image: imageId });
        } else if (type === 'navbarLogo') {
            projectState.updateSection(sectionId, { logoImage: imageId });
        } else if (type === 'gallery') {
            projectState.addGalleryImage(sectionId, imageId);
        }
        document.getElementById('image-modal').style.display = 'none';
    };

    document.getElementById('close-modal').addEventListener('click', () => {
        document.getElementById('image-modal').style.display = 'none';
    });
}
