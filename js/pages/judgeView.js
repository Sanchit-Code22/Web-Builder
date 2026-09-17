import { navigate } from '../app.js';
import { isAdmin, getAllSubmissions, getScore, saveScore } from '../utils/firebaseHelpers.js';
import { scoringRubric, calculateTotal, validateScores, MAX_TOTAL } from '../utils/scoring.js';
import { themes } from '../data/themes.js';
import { renderHeroSection, renderAboutSection, renderEventsSection, renderScheduleSection, renderGallerySection, renderContactSection, renderFooterSection, renderNavbarSection, renderButtonBlockSection, renderCustomImageSection, renderBlankSection } from './builder.js';

let currentSubmission = null;
let currentScore = {};

export function render() {
    return `
        <div class="judge-layout">
            <div class="judge-preview" id="judge-preview-container">
                <div style="display:flex; justify-content:center; align-items:center; height:100%;">
                    <p>Loading preview...</p>
                </div>
            </div>
            
            <div class="judge-panel">
                <div class="judge-panel-header">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                        <button id="btn-back" class="admin-btn admin-btn-outline" style="padding: 0.5rem; margin:0; width:auto; border:none;">&larr; Back</button>
                        <h2>Evaluation</h2>
                    </div>
                    <div id="participant-info">Loading participant info...</div>
                </div>
                
                <div class="judge-panel-content" id="scoring-form">
                    <!-- Scoring items injected here -->
                </div>
                
                <div class="judge-panel-footer">
                    <div>
                        <div style="color:#aaa; font-size:0.875rem;">Total Score</div>
                        <div class="total-score"><span id="score-total">0</span> / ${MAX_TOTAL}</div>
                    </div>
                    <button id="btn-submit-score" class="admin-btn admin-btn-primary" style="margin:0; width:auto;">Submit Score</button>
                </div>
            </div>
        </div>
    `;
}

export function init() {
    if (!isAdmin()) {
        navigate('#admin/login');
        return;
    }

    const hash = window.location.hash;
    const idMatch = hash.match(/id=([^&]+)/);
    const participantId = idMatch ? idMatch[1] : null;

    if (!participantId) {
        alert('No participant ID provided');
        navigate('#admin/dashboard');
        return;
    }

    loadJudgingData(participantId);

    const btnBack = document.getElementById('btn-back');
    const btnSubmit = document.getElementById('btn-submit-score');

    btnBack.addEventListener('click', () => navigate('#admin/dashboard'));
    btnSubmit.addEventListener('click', () => submitScore(participantId));

    return () => {
        // cleanup if needed
    };
}

async function loadJudgingData(participantId) {
    try {
        const submissions = await getAllSubmissions();
        currentSubmission = submissions.find(s => s.participantId === participantId || s.id === participantId);
        
        if (!currentSubmission) {
            document.getElementById('judge-preview-container').innerHTML = '<div style="padding:2rem;">Submission preview not found.</div>';
            return;
        }

        const existingScore = await getScore(participantId);
        if (existingScore) {
            currentScore = existingScore;
        }

        updateParticipantInfo();
        renderPreview();
        renderScoringForm();
        updateTotalDisplay();
    } catch (e) {
        console.error('Error loading judging data:', e);
    }
}

function updateParticipantInfo() {
    const infoContainer = document.getElementById('participant-info');
    const p = currentSubmission.participant;
    if (p) {
        infoContainer.innerHTML = `
            <strong>${p.name}</strong><br>
            <span style="color:#aaa; font-size:0.875rem;">${p.college}</span>
        `;
    } else {
        infoContainer.innerHTML = `<strong>Participant #${currentSubmission.participantId || currentSubmission.id}</strong>`;
    }
}

function renderPreview() {
    const container = document.getElementById('judge-preview-container');
    const project = currentSubmission.projectSnapshot;
    
    if (!project || !project.sections) {
        container.innerHTML = '<div style="padding:2rem;">No website project snapshot available for preview.</div>';
        return;
    }

    // Apply theme tokens
    const theme = themes[project.themeId] || themes['ocean'];
    let styleStr = '';
    if (theme && theme.tokens) {
        for (const [key, val] of Object.entries(theme.tokens)) {
            styleStr += `${key}: ${val}; `;
        }
    }
    
    const typographyClass = `typo-${project.typography || 'modern'}`;

    let sectionsHtml = project.sections.map(section => {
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
            default: content = `<div>${section.type}</div>`; break;
        }
        return `<div class="canvas-section-wrapper">${content}</div>`;
    }).join('');

    container.innerHTML = `
        <div class="canvas-wrapper ${typographyClass}" style="${styleStr} background-color: var(--theme-bg); color: var(--theme-text); min-height: 100%; width: 100%; overflow-y: auto; padding-bottom: 40px;">
            ${sectionsHtml}
        </div>
    `;
}

function renderScoringForm() {
    const form = document.getElementById('scoring-form');
    let html = '';
    
    scoringRubric.forEach(cat => {
        const val = currentScore[cat.key] !== undefined ? currentScore[cat.key] : 0;
        
        html += `
            <div class="scoring-category">
                <div class="scoring-category-header">
                    <h4>${cat.name} <span style="color:#888; font-weight:normal; font-size:0.875rem;">(Max ${cat.maxPoints})</span></h4>
                </div>
                <div class="scoring-category-desc">${cat.description}</div>
                <div class="scoring-input-group">
                    <input type="range" class="score-range" data-key="${cat.key}" min="0" max="${cat.maxPoints}" value="${val}" step="1">
                    <input type="number" class="score-number" data-key="${cat.key}" min="0" max="${cat.maxPoints}" value="${val}">
                </div>
            </div>
        `;
    });
    
    form.innerHTML = html;

    // Attach listeners
    const ranges = form.querySelectorAll('.score-range');
    const numbers = form.querySelectorAll('.score-number');

    const updateScore = (key, val) => {
        currentScore[key] = parseInt(val, 10);
        // Sync range and number
        const rangeEl = form.querySelector(`.score-range[data-key="${key}"]`);
        const numEl = form.querySelector(`.score-number[data-key="${key}"]`);
        if (rangeEl) rangeEl.value = val;
        if (numEl) numEl.value = val;
        updateTotalDisplay();
    };

    ranges.forEach(r => r.addEventListener('input', (e) => updateScore(e.target.dataset.key, e.target.value)));
    numbers.forEach(n => n.addEventListener('input', (e) => {
        let val = parseInt(e.target.value, 10);
        const max = parseInt(e.target.max, 10);
        if (isNaN(val)) val = 0;
        if (val > max) val = max;
        if (val < 0) val = 0;
        updateScore(e.target.dataset.key, val);
    }));
}

function updateTotalDisplay() {
    const total = calculateTotal(currentScore);
    document.getElementById('score-total').textContent = total;
}

async function submitScore(participantId) {
    const errors = validateScores(currentScore);
    if (errors.length > 0) {
        alert('Please fill out all score categories correctly.');
        return;
    }

    try {
        const btn = document.getElementById('btn-submit-score');
        btn.textContent = 'Saving...';
        await saveScore(participantId, currentScore);
        alert('Score saved successfully!');
        navigate('#admin/dashboard');
    } catch (e) {
        console.error(e);
        alert('Failed to save score.');
        document.getElementById('btn-submit-score').textContent = 'Submit Score';
    }
}
