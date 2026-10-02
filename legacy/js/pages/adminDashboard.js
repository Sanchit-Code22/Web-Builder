import { navigate } from '../app.js';
import { isAdmin, signOutAdmin, getAllParticipants, getAllSubmissions, getLeaderboard, clearAllDatabaseData } from '../utils/firebaseHelpers.js';

let participants = [];
let submissions = [];
let scores = [];

export function render() {
    return `
        <div class="admin-layout">
            <header class="admin-header">
                <h1>BuildRush Admin</h1>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <button id="btn-export-pdf" class="admin-btn admin-btn-secondary" style="padding: 0.5rem 1rem; margin: 0;">📄 Export PDF</button>
                    <button id="btn-export-excel" class="admin-btn admin-btn-primary" style="padding: 0.5rem 1rem; margin: 0;">📥 Export Excel</button>
                    <button id="btn-reset-db" class="admin-btn admin-btn-danger" style="padding: 0.5rem 1rem; margin: 0; background:#dc2626; color:white; border:none;">🧹 Reset All Data</button>
                    <button id="btn-sign-out" class="admin-btn admin-btn-outline" style="padding: 0.5rem 1rem; margin: 0;">Sign Out</button>
                </div>
            </header>
            
            <main class="admin-container">
                <div class="admin-tabs">
                    <button class="admin-tab active" data-tab="overview">Overview</button>
                    <button class="admin-tab" data-tab="participants">Participants</button>
                    <button class="admin-tab" data-tab="submissions">Submissions</button>
                    <button class="admin-tab" data-tab="results">Results</button>
                </div>
                
                <div id="dashboard-content">
                    <div style="text-align: center; padding: 4rem;">Loading data...</div>
                </div>
            </main>
        </div>
    `;
}

export function init() {
    if (!isAdmin()) {
        navigate('#admin/login');
        return;
    }

    const contentDiv = document.getElementById('dashboard-content');
    const tabs = document.querySelectorAll('.admin-tab');
    
    // Load data
    loadData().then(() => {
        renderTab('overview');
    });

    // Event listeners
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            tabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            renderTab(e.target.dataset.tab);
        });
    });

    document.getElementById('btn-sign-out').addEventListener('click', () => {
        signOutAdmin();
        navigate('#admin/login');
    });

    const exportExcelBtn = document.getElementById('btn-export-excel');
    if (exportExcelBtn) {
        exportExcelBtn.addEventListener('click', exportToExcel);
    }

    const exportPdfBtn = document.getElementById('btn-export-pdf');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportToPDF);
    }

    const resetBtn = document.getElementById('btn-reset-db');
    if (resetBtn) {
        resetBtn.addEventListener('click', async () => {
            if (confirm('⚠️ WARNING: This will permanently delete ALL participants, projects, submissions, and scores. Are you sure?')) {
                resetBtn.textContent = 'Clearing...';
                await clearAllDatabaseData();
                alert('Database cleared successfully!');
                window.location.reload();
            }
        });
    }

    // Delegation for dynamic buttons
    const clickHandler = (e) => {
        if (e.target.classList.contains('btn-judge')) {
            const id = e.target.dataset.id;
            navigate(`#admin/judge?id=${id}`);
        }
    };
    contentDiv.addEventListener('click', clickHandler);

    return () => {
        contentDiv.removeEventListener('click', clickHandler);
    };
}

function exportToExcel() {
    if (!participants || participants.length === 0) {
        alert('No data available to export.');
        return;
    }

    // Prepare headers
    const headers = ['Rank', 'Name', 'College / Roll', 'Email', 'Submission Status', 'Total Score (out of 100)'];
    
    // Prepare rows
    const rows = participants.map((p, idx) => {
        const sub = submissions.find(s => s.participantId === p.id);
        const score = scores.find(s => s.participantId === p.id);
        
        let status = 'Building';
        if (score) status = 'Scored';
        else if (sub) status = 'Submitted';
        
        const rank = score ? (scores.findIndex(s => s.participantId === p.id) + 1) : '-';
        const total = score ? score.total : 'N/A';

        return [
            rank,
            `"${(p.name || '').replace(/"/g, '""')}"`,
            `"${(p.college || '').replace(/"/g, '""')}"`,
            `"${(p.email || '').replace(/"/g, '""')}"`,
            `"${status}"`,
            total
        ];
    });

    // Sort rows by rank if scored, then by status
    rows.sort((a, b) => {
        if (a[0] !== '-' && b[0] !== '-') return parseInt(a[0]) - parseInt(b[0]);
        if (a[0] !== '-') return -1;
        if (b[0] !== '-') return 1;
        return 0;
    });

    // Create CSV content with UTF-8 BOM for Excel formatting
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `BuildRush_Results_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function exportToPDF() {
    if (!participants || participants.length === 0) {
        alert('No data available to export.');
        return;
    }

    const printWin = window.open('', '_blank');
    if (!printWin) {
        alert('Please allow popups to generate the PDF report.');
        return;
    }

    const rows = participants.map((p) => {
        const sub = submissions.find(s => s.participantId === p.id);
        const score = scores.find(s => s.participantId === p.id);
        
        let status = 'Building';
        if (score) status = 'Scored';
        else if (sub) status = 'Submitted';
        
        const rank = score ? (scores.findIndex(s => s.participantId === p.id) + 1) : '-';
        const total = score ? score.total : 'N/A';

        return { rank, name: p.name, college: p.college, email: p.email, status, total };
    });

    rows.sort((a, b) => {
        if (a.rank !== '-' && b.rank !== '-') return parseInt(a.rank) - parseInt(b.rank);
        if (a.rank !== '-') return -1;
        if (b.rank !== '-') return 1;
        return 0;
    });

    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>BuildRush Competition Report</title>
            <style>
                body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #111; padding: 40px; margin: 0; }
                .header { border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
                .brand { font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
                .subbrand { font-size: 14px; color: #666; font-weight: 400; margin-top: 4px; }
                .meta { text-align: right; font-size: 12px; color: #555; }
                .stats { display: flex; gap: 20px; margin-bottom: 30px; }
                .stat-box { background: #f5f5f7; border-radius: 8px; padding: 12px 20px; flex: 1; }
                .stat-box .num { font-size: 22px; font-weight: 700; }
                .stat-box .lbl { font-size: 11px; text-transform: uppercase; color: #777; letter-spacing: 0.5px; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th { text-align: left; padding: 10px 12px; background: #f5f5f7; font-size: 12px; text-transform: uppercase; color: #555; border-bottom: 1px solid #ddd; }
                td { padding: 12px; border-bottom: 1px solid #eee; font-size: 13px; }
                tr:nth-child(even) { background: #fafafa; }
                .rank { font-weight: 700; font-size: 14px; }
                .badge { padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; display: inline-block; }
                .badge-scored { background: #d1fae5; color: #065f46; }
                .badge-submitted { background: #dbeafe; color: #1e40af; }
                .badge-building { background: #f3f4f6; color: #374151; }
                .score { font-weight: 700; font-size: 14px; color: #111; }
                @media print {
                    body { padding: 0; }
                    @page { margin: 1.5cm; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div>
                    <div class="brand">BUILDRUSH 2026</div>
                    <div class="subbrand">Official Competition Results Report</div>
                </div>
                <div class="meta">
                    <div>Generated: ${dateStr}</div>
                    <div>Total Participants: ${participants.length}</div>
                </div>
            </div>

            <div class="stats">
                <div class="stat-box">
                    <div class="num">${participants.length}</div>
                    <div class="lbl">Registered</div>
                </div>
                <div class="stat-box">
                    <div class="num">${submissions.length}</div>
                    <div class="lbl">Submissions</div>
                </div>
                <div class="stat-box">
                    <div class="num">${scores.length}</div>
                    <div class="lbl">Scored</div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Participant Name</th>
                        <th>College / Roll</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Score</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(r => `
                        <tr>
                            <td class="rank">${r.rank !== '-' ? '#' + r.rank : '-'}</td>
                            <td><strong>${r.name || 'Unknown'}</strong></td>
                            <td>${r.college || ''}</td>
                            <td>${r.email || ''}</td>
                            <td>
                                <span class="badge badge-${r.status.toLowerCase()}">${r.status}</span>
                            </td>
                            <td class="score">${r.total !== 'N/A' ? r.total + ' / 100' : 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <script>
                window.onload = function() {
                    setTimeout(function() {
                        window.print();
                    }, 200);
                };
            </script>
        </body>
        </html>
    `;

    printWin.document.write(html);
    printWin.document.close();
}

async function loadData() {
    try {
        [participants, submissions, scores] = await Promise.all([
            getAllParticipants(),
            getAllSubmissions(),
            getLeaderboard()
        ]);
    } catch (error) {
        console.error('Failed to load data:', error);
    }
}

function renderTab(tabId) {
    const contentDiv = document.getElementById('dashboard-content');
    
    if (tabId === 'overview') {
        const totalP = participants.length;
        const totalS = submissions.length;
        const scoredS = scores.length;
        const avgScore = scoredS > 0 ? (scores.reduce((acc, s) => acc + s.total, 0) / scoredS).toFixed(1) : 0;

        contentDiv.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Total Participants</div>
                    <div class="stat-value">${totalP}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Submissions</div>
                    <div class="stat-value">${totalS}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Scored</div>
                    <div class="stat-value">${scoredS}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Avg Score</div>
                    <div class="stat-value">${avgScore}</div>
                </div>
            </div>
            
            <h3>Recent Submissions</h3>
            ${renderSubmissionsTable(submissions.slice(0, 5))}
        `;
    } else if (tabId === 'participants') {
        contentDiv.innerHTML = `
            <div class="admin-table-container">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>College</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${participants.map(p => {
                            const isSub = submissions.some(s => s.participantId === p.id || s.id === p.id);
                            const isScored = scores.some(s => s.participantId === p.id || s.id === p.id);
                            let status = 'Building';
                            let badgeClass = 'status-active';
                            if (isScored) { status = 'Scored'; badgeClass = 'status-scored'; }
                            else if (isSub) { status = 'Submitted'; badgeClass = 'status-submitted'; }
                            
                            return `
                            <tr>
                                <td>${p.name}</td>
                                <td>${p.college}</td>
                                <td><span class="status-badge ${badgeClass}">${status}</span></td>
                            </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } else if (tabId === 'submissions') {
        contentDiv.innerHTML = renderSubmissionsTable(submissions);
    } else if (tabId === 'results') {
        contentDiv.innerHTML = `
            <div class="admin-table-container">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Name</th>
                            <th>College</th>
                            <th>Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${scores.map((s, idx) => `
                            <tr>
                                <td>#${idx + 1}</td>
                                <td>${s.participant ? s.participant.name : 'Unknown'}</td>
                                <td>${s.participant ? s.participant.college : ''}</td>
                                <td><strong>${s.total}</strong> / 100</td>
                            </tr>
                        `).join('')}
                        ${scores.length === 0 ? '<tr><td colspan="4" style="text-align:center">No scores yet</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        `;
    }
}

function renderSubmissionsTable(subs) {
    if (!subs.length) return '<p>No submissions yet.</p>';
    
    return `
        <div class="admin-table-container">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Participant</th>
                        <th>College</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${subs.map(s => {
                        const targetId = s.participantId || s.id;
                        const score = scores.find(score => score.participantId === targetId || score.id === targetId);
                        const isScored = !!score;
                        const pName = s.participant ? s.participant.name : (s.name || 'Unknown');
                        const pCollege = s.participant ? s.participant.college : (s.college || '');
                        return `
                        <tr>
                            <td>${pName}</td>
                            <td>${pCollege}</td>
                            <td>
                                ${isScored 
                                    ? `<span class="status-badge status-scored">Scored (${score.total})</span>`
                                    : `<span class="status-badge status-submitted">Submitted</span>`
                                }
                            </td>
                            <td>
                                <button class="admin-btn admin-btn-primary btn-judge" data-id="${targetId}" style="padding: 0.5rem 1rem; margin: 0; width: auto;">
                                    ${isScored ? 'Edit Score' : 'Score Now'}
                                </button>
                            </td>
                        </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}
