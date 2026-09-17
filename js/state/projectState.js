// ============================================================
// BuildRush — Project State Manager
// ============================================================
// Central state management for the builder. Stores the entire
// project as a serializable object. Provides methods to update
// sections, theme, colors, fonts, and section order.
// ============================================================

import { themes } from '../data/themes.js';
import { getTemplate } from '../data/templates.js';
import { createDefaultSections, createSection } from '../data/defaultSections.js';

class ProjectState {
    constructor() {
        this.listeners = [];
        this.state = null;
        this.selectedSectionId = null;
        this.selectedSectionListeners = [];
    }

    // Initialize from a template
    initFromTemplate(templateId, participantId) {
        const template = getTemplate(templateId);
        const sections = createDefaultSections(template.sections, template.defaults);

        this.state = {
            participantId,
            templateId,
            themeId: template.theme,
            typography: template.typography || 'modern',
            colors: {
                primary: null,   // null = use theme default
                secondary: null,
                background: null,
                text: null,
                button: null
            },
            sections,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        this._notify();
        this._saveLocal();
        return this.state;
    }

    // Load from saved state
    loadState(savedState) {
        this.state = savedState;
        this._notify();
    }

    // Try to restore from localStorage
    restoreLocal(participantId) {
        try {
            const key = `buildrush-project-${participantId}`;
            const saved = localStorage.getItem(key);
            if (saved) {
                this.state = JSON.parse(saved);
                this._notify();
                return true;
            }
        } catch (e) {
            console.warn('Failed to restore local state:', e);
        }
        return false;
    }

    getState() {
        return this.state;
    }

    // --- Theme & Global Customization ---

    setTheme(themeId) {
        if (!this.state || !themes[themeId]) return;
        this.state.themeId = themeId;
        this.state.colors = { primary: null, secondary: null, background: null, text: null, button: null };
        this._update();
    }

    setTypography(typographyId) {
        if (!this.state) return;
        this.state.typography = typographyId;
        this._update();
    }

    setColor(colorKey, value) {
        if (!this.state) return;
        this.state.colors[colorKey] = value;
        this._update();
    }

    getActiveTheme() {
        if (!this.state) return themes.ocean;
        return themes[this.state.themeId] || themes.ocean;
    }

    getEffectiveColors() {
        const theme = this.getActiveTheme();
        const tokens = theme.tokens;
        const overrides = this.state?.colors || {};
        return {
            primary: overrides.primary || tokens['--theme-primary'],
            secondary: overrides.secondary || tokens['--theme-secondary'],
            background: overrides.background || tokens['--theme-bg'],
            text: overrides.text || tokens['--theme-text'],
            button: overrides.button || tokens['--theme-btn-bg']
        };
    }

    // --- Section Management ---

    getSections() {
        return this.state?.sections || [];
    }

    getSection(sectionId) {
        return this.state?.sections.find(s => s.id === sectionId) || null;
    }

    updateSection(sectionId, updates) {
        if (!this.state) return;
        const idx = this.state.sections.findIndex(s => s.id === sectionId);
        if (idx === -1) return;
        this.state.sections[idx] = { ...this.state.sections[idx], ...updates };
        this._update();
    }

    addSection(type, afterSectionId = null) {
        if (!this.state) return null;
        const section = createSection(type);
        if (!section) return null;

        if (afterSectionId) {
            const idx = this.state.sections.findIndex(s => s.id === afterSectionId);
            this.state.sections.splice(idx + 1, 0, section);
        } else {
            // Add before footer if exists, otherwise at end
            const footerIdx = this.state.sections.findIndex(s => s.type === 'footer');
            if (footerIdx !== -1) {
                this.state.sections.splice(footerIdx, 0, section);
            } else {
                this.state.sections.push(section);
            }
        }

        this._update();
        this.selectSection(section.id);
        return section;
    }

    removeSection(sectionId) {
        if (!this.state) return;
        this.state.sections = this.state.sections.filter(s => s.id !== sectionId);
        if (this.selectedSectionId === sectionId) {
            this.selectSection(null);
        }
        this._update();
    }

    moveSectionUp(sectionId) {
        if (!this.state) return;
        const idx = this.state.sections.findIndex(s => s.id === sectionId);
        if (idx <= 0) return;
        [this.state.sections[idx - 1], this.state.sections[idx]] =
            [this.state.sections[idx], this.state.sections[idx - 1]];
        this._update();
    }

    moveSectionDown(sectionId) {
        if (!this.state) return;
        const idx = this.state.sections.findIndex(s => s.id === sectionId);
        if (idx === -1 || idx >= this.state.sections.length - 1) return;
        [this.state.sections[idx], this.state.sections[idx + 1]] =
            [this.state.sections[idx + 1], this.state.sections[idx]];
        this._update();
    }

    // --- Event Card Management ---

    addEventCard(sectionId) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'events') return;
        section.cards.push({
            icon: '🎯',
            title: 'New Event',
            description: 'Add a description for this event.'
        });
        this._update();
    }

    updateEventCard(sectionId, cardIndex, updates) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'events') return;
        if (cardIndex >= 0 && cardIndex < section.cards.length) {
            section.cards[cardIndex] = { ...section.cards[cardIndex], ...updates };
            this._update();
        }
    }

    removeEventCard(sectionId, cardIndex) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'events') return;
        section.cards.splice(cardIndex, 1);
        this._update();
    }

    // --- Schedule Entry Management ---

    addScheduleEntry(sectionId) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'schedule') return;
        section.entries.push({
            time: '12:00 PM',
            event: 'New Event',
            venue: 'Venue'
        });
        this._update();
    }

    updateScheduleEntry(sectionId, entryIndex, updates) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'schedule') return;
        if (entryIndex >= 0 && entryIndex < section.entries.length) {
            section.entries[entryIndex] = { ...section.entries[entryIndex], ...updates };
            this._update();
        }
    }

    removeScheduleEntry(sectionId, entryIndex) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'schedule') return;
        section.entries.splice(entryIndex, 1);
        this._update();
    }

    // --- Gallery Image Management ---

    addGalleryImage(sectionId, imageId) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'gallery') return;
        if (!section.images.includes(imageId)) {
            section.images.push(imageId);
            this._update();
        }
    }

    removeGalleryImage(sectionId, imageId) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'gallery') return;
        section.images = section.images.filter(id => id !== imageId);
        this._update();
    }

    // --- Navbar Link Management ---

    addNavbarLink(sectionId) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'navbar') return;
        if (!section.links) section.links = [];
        section.links.push({ text: 'New Link', url: '#' });
        this._update();
    }

    updateNavbarLink(sectionId, linkIndex, updates) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'navbar') return;
        if (section.links && linkIndex >= 0 && linkIndex < section.links.length) {
            section.links[linkIndex] = { ...section.links[linkIndex], ...updates };
            this._update();
        }
    }

    removeNavbarLink(sectionId, linkIndex) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'navbar') return;
        if (section.links) {
            section.links.splice(linkIndex, 1);
            this._update();
        }
    }

    // --- Custom Button Block Management ---

    addCustomButton(sectionId) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'buttonBlock') return;
        if (!section.buttons) section.buttons = [];
        section.buttons.push({ text: 'New Button', url: '#', style: 'primary', icon: '🔗' });
        this._update();
    }

    updateCustomButton(sectionId, btnIndex, updates) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'buttonBlock') return;
        if (section.buttons && btnIndex >= 0 && btnIndex < section.buttons.length) {
            section.buttons[btnIndex] = { ...section.buttons[btnIndex], ...updates };
            this._update();
        }
    }

    removeCustomButton(sectionId, btnIndex) {
        const section = this.getSection(sectionId);
        if (!section || section.type !== 'buttonBlock') return;
        if (section.buttons) {
            section.buttons.splice(btnIndex, 1);
            this._update();
        }
    }

    // --- Selection ---

    selectSection(sectionId) {
        this.selectedSectionId = sectionId;
        this.selectedSectionListeners.forEach(fn => fn(sectionId));
    }

    getSelectedSection() {
        if (!this.selectedSectionId) return null;
        return this.getSection(this.selectedSectionId);
    }

    onSelectionChange(fn) {
        this.selectedSectionListeners.push(fn);
        return () => {
            this.selectedSectionListeners = this.selectedSectionListeners.filter(l => l !== fn);
        };
    }

    // --- Serialization ---

    serialize() {
        return JSON.stringify(this.state);
    }

    deserialize(json) {
        try {
            this.state = JSON.parse(json);
            this._notify();
            return true;
        } catch (e) {
            console.error('Failed to deserialize project:', e);
            return false;
        }
    }

    // --- Listeners ---

    onChange(fn) {
        this.listeners.push(fn);
        return () => {
            this.listeners = this.listeners.filter(l => l !== fn);
        };
    }

    _update() {
        if (this.state) this.state.updatedAt = Date.now();
        this._notify();
        this._saveLocal();
    }

    _notify() {
        this.listeners.forEach(fn => fn(this.state));
    }

    _saveLocal() {
        if (!this.state?.participantId) return;
        try {
            const key = `buildrush-project-${this.state.participantId}`;
            localStorage.setItem(key, JSON.stringify(this.state));
        } catch (e) {
            console.warn('Failed to save locally:', e);
        }
    }
}

// Singleton instance
export const projectState = new ProjectState();
export default projectState;
