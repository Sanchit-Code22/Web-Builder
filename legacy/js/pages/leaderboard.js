import { navigate } from '../app.js';
import { getLeaderboard } from '../utils/firebaseHelpers.js';

export function render() {
    return `
        <div class="admin-layout" style="background: radial-gradient(circle at top, #1a1a2e 0%, #000 100%); min-height: 100vh;">
            <header class="admin-header">
                <h1>BuildRush</h1>
                <button id="btn-home" class="admin-btn admin-btn-outline" style="padding: 0.5rem 1rem; margin: 0; width: auto;">Back to Home</button>
            </header>
            
            <main class="admin-container" style="max-width: 900px; padding-top: 3rem;">
                <div style="text-align: center; margin-bottom: 2rem;">
                    <h2 style="font-family: 'Space Grotesk', sans-serif; font-size: 2.5rem; margin-bottom: 0.5rem;">Competition Results</h2>
                    <p style="color: #aaa;">The top builders of BuildRush</p>
                    <button id="btn-refresh" class="admin-btn admin-btn-outline" style="padding: 0.25rem 0.75rem; font-size: 0.8rem; margin-top: 1rem; width: auto;">&#x21bb; Refresh</button>
                </div>

                <div id="leaderboard-content">
                    <div style="text-align: center; padding: 4rem;">Loading results...</div>
                </div>
            </main>
        </div>
    `;
}

export function init() {
    const btnHome = document.getElementById('btn-home');
    const btnRefresh = document.getElementById('btn-refresh');

    btnHome.addEventListener('click', () => navigate('#'));
    btnRefresh.addEventListener('click', () => loadLeaderboardData());

    loadLeaderboardData();

    return () => {
        // cleanup
    };
}

async function loadLeaderboardData() {
    const container = document.getElementById('leaderboard-content');
    container.innerHTML = '<div style="text-align: center; padding: 4rem;">Loading results...</div>';

    try {
        const scores = await getLeaderboard();
        
        if (!scores || scores.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 4rem; background: rgba(255,255,255,0.05); border-radius: 12px;">
                    <h3 style="color: #aaa; margin:0;">Results will be announced soon</h3>
                    <p style="color: #666; margin-top: 0.5rem;">Check back after the judging phase is complete.</p>
                </div>
            `;
            return;
        }

        renderLeaderboard(scores, container);
    } catch (e) {
        console.error('Failed to load leaderboard', e);
        container.innerHTML = '<div style="text-align: center; padding: 4rem; color: #ff6b6b;">Failed to load results. Please try again later.</div>';
    }
}

function renderLeaderboard(scores, container) {
    const top3 = scores.slice(0, 3);
    const rest = scores.slice(3);

    let html = '';

    // Render Podium if there are at least 3 scores, or as many as available
    if (top3.length > 0) {
        // Order for podium visually: 2nd, 1st, 3rd
        const podiumOrder = [];
        if (top3[1]) podiumOrder.push({ ...top3[1], rank: 2 });
        if (top3[0]) podiumOrder.push({ ...top3[0], rank: 1 });
        if (top3[2]) podiumOrder.push({ ...top3[2], rank: 3 });

        html += `<div class="podium-container">`;
        podiumOrder.forEach(s => {
            html += `
                <div class="podium-item rank-${s.rank}">
                    <div class="podium-info">
                        <div class="podium-name">${s.participant ? s.participant.name : 'Unknown'}</div>
                        <div class="podium-college">${s.participant ? s.participant.college : ''}</div>
                    </div>
                    <div class="podium-block">
                        <div class="podium-rank">#${s.rank}</div>
                        <div class="podium-score">${s.total}</div>
                    </div>
                </div>
            `;
        });
        html += `</div>`;
    }

    // Render Table for all
    html += `
        <div class="admin-table-container" style="margin-top: 3rem;">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Participant</th>
                        <th>College</th>
                        <th style="text-align:right;">Score</th>
                    </tr>
                </thead>
                <tbody>
                    ${scores.map((s, idx) => {
                        const rank = idx + 1;
                        let rowStyle = '';
                        if (rank === 1) rowStyle = 'background: rgba(255, 215, 0, 0.1);';
                        else if (rank === 2) rowStyle = 'background: rgba(224, 224, 224, 0.1);';
                        else if (rank === 3) rowStyle = 'background: rgba(205, 127, 50, 0.1);';

                        return `
                        <tr style="${rowStyle}">
                            <td style="font-weight:bold; color:${rank <= 3 ? '#fff' : '#aaa'};">#${rank}</td>
                            <td style="font-weight:${rank <= 3 ? 'bold' : 'normal'};">${s.participant ? s.participant.name : 'Unknown'}</td>
                            <td style="color: #aaa;">${s.participant ? s.participant.college : ''}</td>
                            <td style="text-align:right; font-weight:bold; font-family:'Space Grotesk', sans-serif;">${s.total}</td>
                        </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = html;
}
