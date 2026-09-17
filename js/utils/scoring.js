// ============================================================
// BuildRush — Scoring Utility
// ============================================================
// Defines the rubric categories and calculates scores.
// ============================================================

export const scoringRubric = [
    { key: 'hero', name: 'Hero Section', maxPoints: 10, description: 'Clear festival identity, strong first impression and CTA' },
    { key: 'about', name: 'About Section', maxPoints: 5, description: 'Useful, concise and readable explanation' },
    { key: 'events', name: 'At Least 3 Events', maxPoints: 10, description: 'Complete and understandable event information' },
    { key: 'schedule', name: 'Schedule', maxPoints: 10, description: 'Readable, organized schedule' },
    { key: 'cta', name: 'Registration CTA', maxPoints: 5, description: 'Visible and relevant call to action' },
    { key: 'creativity', name: 'Creativity', maxPoints: 20, description: 'Originality and quality of design decisions' },
    { key: 'design', name: 'Visual Design', maxPoints: 15, description: 'Typography, spacing, hierarchy and consistency' },
    { key: 'customization', name: 'Use of Customization', maxPoints: 10, description: 'Effective use of themes, colors, cards, imagery and layout' },
    { key: 'content', name: 'Content Quality', maxPoints: 5, description: 'Clarity, relevance and professionalism' },
    { key: 'ux', name: 'User Experience', maxPoints: 10, description: 'Navigation, readability and overall usability' }
];

export function calculateTotal(scores) {
    return scoringRubric.reduce((total, category) => {
        return total + (scores[category.key] || 0);
    }, 0);
}

export function validateScores(scores) {
    const errors = [];
    for (const category of scoringRubric) {
        const value = scores[category.key];
        if (value === undefined || value === null) {
            errors.push(`${category.name} score is required`);
        } else if (value < 0 || value > category.maxPoints) {
            errors.push(`${category.name} must be between 0 and ${category.maxPoints}`);
        }
    }
    return errors;
}

export const MAX_TOTAL = 100;

export default { scoringRubric, calculateTotal, validateScores, MAX_TOTAL };
