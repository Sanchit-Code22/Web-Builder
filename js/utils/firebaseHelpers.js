// ============================================================
// BuildRush — Supabase Helpers
// ============================================================
// All database operations for participants, projects,
// submissions, scores, and admin functions.
// ============================================================

import { supabase, isSupabaseConfigured } from '../supabase.js';

// ---- Participant Operations ----

export async function createParticipant(name, college, email = '') {
    if (!isSupabaseConfigured()) {
        // Offline mode: use localStorage
        const id = 'participant-' + Date.now();
        const participant = { id, name, college, email, createdAt: Date.now() };
        localStorage.setItem(`buildrush-participant-${id}`, JSON.stringify(participant));
        localStorage.setItem('buildrush-current-participant', id);
        return participant;
    }

    try {
        const { data, error } = await supabase
            .from('participants')
            .insert([{ name, college, email }])
            .select()
            .single();

        if (error) throw error;
        
        const participant = { id: data.id, name: data.name, college: data.college, email: data.email };
        localStorage.setItem('buildrush-current-participant', data.id);
        return participant;
    } catch (e) {
        console.error('Participant creation failed:', e);
        // Fallback
        const id = 'participant-' + Date.now();
        const participant = { id, name, college, email, createdAt: Date.now() };
        localStorage.setItem(`buildrush-participant-${id}`, JSON.stringify(participant));
        localStorage.setItem('buildrush-current-participant', id);
        return participant;
    }
}

export function getCurrentParticipantId() {
    return localStorage.getItem('buildrush-current-participant');
}

export function setCurrentParticipantId(id) {
    localStorage.setItem('buildrush-current-participant', id);
}

// ---- Project Operations ----

export async function saveProject(participantId, projectData) {
    if (!isSupabaseConfigured()) {
        localStorage.setItem(`buildrush-project-${participantId}`, JSON.stringify(projectData));
        return true;
    }

    try {
        const { error } = await supabase
            .from('projects')
            .upsert({ participant_id: participantId, project_data: projectData });
            
        if (error) throw error;

        // Also save locally for resilience
        localStorage.setItem(`buildrush-project-${participantId}`, JSON.stringify(projectData));
        return true;
    } catch (e) {
        console.error('Save failed:', e);
        // Fallback to local
        localStorage.setItem(`buildrush-project-${participantId}`, JSON.stringify(projectData));
        return false;
    }
}

export async function loadProject(participantId) {
    if (!isSupabaseConfigured()) {
        const saved = localStorage.getItem(`buildrush-project-${participantId}`);
        return saved ? JSON.parse(saved) : null;
    }

    try {
        const { data, error } = await supabase
            .from('projects')
            .select('project_data')
            .eq('participant_id', participantId)
            .single();

        if (data && data.project_data) {
            return data.project_data;
        }
    } catch (e) {
        console.warn('Cloud load failed, trying local:', e);
    }

    // Fallback to local
    const saved = localStorage.getItem(`buildrush-project-${participantId}`);
    return saved ? JSON.parse(saved) : null;
}

// ---- Submission Operations ----

export async function submitProject(participantId, projectData) {
    const submission = {
        participantId,
        projectSnapshot: projectData,
        submittedAt: Date.now(),
        status: 'submitted'
    };

    if (!isSupabaseConfigured()) {
        localStorage.setItem(`buildrush-submission-${participantId}`, JSON.stringify(submission));
        localStorage.setItem(`buildrush-submitted-${participantId}`, 'true');
        return submission;
    }

    try {
        const { error } = await supabase
            .from('submissions')
            .upsert({ participant_id: participantId, project_snapshot: projectData, status: 'submitted' });
            
        if (error) throw error;
        
        localStorage.setItem(`buildrush-submitted-${participantId}`, 'true');
        return submission;
    } catch (e) {
        console.error('Submission failed:', e);
        // Still save locally
        localStorage.setItem(`buildrush-submission-${participantId}`, JSON.stringify(submission));
        localStorage.setItem(`buildrush-submitted-${participantId}`, 'true');
        return submission;
    }
}

export function isSubmitted(participantId) {
    const pId = participantId || getCurrentParticipantId();
    if (!pId) return false;
    return localStorage.getItem(`buildrush-submitted-${pId}`) === 'true';
}

// ---- Admin/Judge Operations ----

export async function getAllSubmissions() {
    const localSubmissions = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('buildrush-submission-')) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                const pId = data.participantId || key.replace('buildrush-submission-', '');
                const pData = localStorage.getItem(`buildrush-participant-${pId}`);
                if (pData) {
                    data.participant = JSON.parse(pData);
                }
                localSubmissions.push(data);
            } catch(e) {}
        }
    }

    if (!isSupabaseConfigured()) {
        return localSubmissions;
    }

    try {
        const { data: submissionsData, error: subError } = await supabase
            .from('submissions')
            .select('*');
            
        if (subError) throw subError;

        const { data: participantsData, error: partError } = await supabase
            .from('participants')
            .select('*');

        const cloudSubmissions = submissionsData.map(sub => {
            const participant = participantsData?.find(p => p.id === sub.participant_id);
            return {
                id: sub.participant_id,
                participantId: sub.participant_id,
                projectSnapshot: sub.project_snapshot,
                status: sub.status,
                submittedAt: sub.submitted_at ? new Date(sub.submitted_at).getTime() : Date.now(),
                participant: participant ? { id: participant.id, name: participant.name, college: participant.college, email: participant.email } : null
            };
        });

        // Deduplicate and merge (cloud takes precedence over local)
        const map = new Map();
        localSubmissions.forEach(s => map.set(s.participantId || s.id, s));
        cloudSubmissions.forEach(s => map.set(s.participantId || s.id, s));

        return Array.from(map.values());
    } catch (e) {
        console.error('Failed to fetch submissions:', e);
        return localSubmissions;
    }
}

export async function getAllParticipants() {
    const localParticipants = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('buildrush-participant-')) {
            try {
                localParticipants.push(JSON.parse(localStorage.getItem(key)));
            } catch(e) {}
        }
    }

    if (!isSupabaseConfigured()) {
        return localParticipants;
    }

    try {
        const { data, error } = await supabase.from('participants').select('*');
        if (error) throw error;
        const cloudParticipants = data.map(doc => ({ id: doc.id, ...doc }));
        
        // Deduplicate and merge
        const map = new Map();
        localParticipants.forEach(p => map.set(p.id, p));
        cloudParticipants.forEach(p => map.set(p.id, p));

        return Array.from(map.values());
    } catch (e) {
        console.error('Failed to fetch participants:', e);
        return localParticipants;
    }
}

export async function saveScore(participantId, scores) {
    const total = Object.values(scores).reduce((sum, v) => sum + (typeof v === 'number' ? v : 0), 0);
    const scoreData = {
        id: participantId,
        participantId,
        ...scores,
        total,
        scoredAt: Date.now()
    };

    localStorage.setItem(`buildrush-score-${participantId}`, JSON.stringify(scoreData));

    if (!isSupabaseConfigured()) {
        return scoreData;
    }

    try {
        const { error } = await supabase
            .from('scores')
            .upsert({ participant_id: participantId, scores: scores, total: total });
            
        if (error) console.error('Supabase score save error:', error);
    } catch (e) {
        console.error('Score save failed:', e);
    }

    return scoreData;
}

export async function getScore(participantId) {
    const localScore = localStorage.getItem(`buildrush-score-${participantId}`);
    if (localScore) {
        try { return JSON.parse(localScore); } catch(e) {}
    }

    if (!isSupabaseConfigured()) {
        return null;
    }

    try {
        const { data, error } = await supabase
            .from('scores')
            .select('*')
            .eq('participant_id', participantId)
            .single();
            
        if (data && data.scores) {
            return {
                id: data.participant_id,
                participantId: data.participant_id,
                ...data.scores,
                total: data.total,
                scoredAt: data.scored_at ? new Date(data.scored_at).getTime() : null
            };
        }
        return null;
    } catch (e) {
        console.warn('Score fetch failed:', e);
        return null;
    }
}

export async function getLeaderboard() {
    const localScores = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('buildrush-score-')) {
            try {
                const score = JSON.parse(localStorage.getItem(key));
                const pId = score.participantId || key.replace('buildrush-score-', '');
                const pData = localStorage.getItem(`buildrush-participant-${pId}`);
                if (pData) {
                    score.participant = JSON.parse(pData);
                }
                localScores.push(score);
            } catch(e) {}
        }
    }

    if (!isSupabaseConfigured()) {
        return localScores.sort((a, b) => (b.total || 0) - (a.total || 0));
    }

    try {
        const { data: scoresData, error: scoresError } = await supabase
            .from('scores')
            .select('*')
            .order('total', { ascending: false });
            
        if (scoresError) throw scoresError;
        
        const { data: participantsData, error: partError } = await supabase
            .from('participants')
            .select('*');

        const cloudScores = scoresData.map(s => {
            const participant = participantsData?.find(p => p.id === s.participant_id);
            return {
                id: s.participant_id,
                participantId: s.participant_id,
                ...s.scores,
                total: s.total,
                scoredAt: s.scored_at ? new Date(s.scored_at).getTime() : null,
                participant: participant ? { id: participant.id, name: participant.name, college: participant.college, email: participant.email } : null
            };
        });

        const map = new Map();
        localScores.forEach(s => map.set(s.participantId || s.id, s));
        cloudScores.forEach(s => map.set(s.participantId || s.id, s));

        return Array.from(map.values()).sort((a, b) => (b.total || 0) - (a.total || 0));
    } catch (e) {
        console.error('Leaderboard fetch failed:', e);
        return localScores.sort((a, b) => (b.total || 0) - (a.total || 0));
    }
}

// ---- Clear Database Operations ----

export async function clearAllDatabaseData() {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('buildrush-') && key !== 'buildrush-admin') {
            keysToRemove.push(key);
        }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));

    if (isSupabaseConfigured()) {
        try {
            await supabase.from('scores').delete().neq('participant_id', '00000000-0000-0000-0000-000000000000');
            await supabase.from('submissions').delete().neq('participant_id', '00000000-0000-0000-0000-000000000000');
            await supabase.from('projects').delete().neq('participant_id', '00000000-0000-0000-0000-000000000000');
            await supabase.from('participants').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        } catch(e) {
            console.error('Database reset failed:', e);
        }
    }
    return true;
}

// ---- Admin Auth ----

export async function signInAdmin() {
    localStorage.setItem('buildrush-admin', 'true');
    return { email: 'admin@buildrush.dev', displayName: 'Admin' };
}

export function signOutAdmin() {
    localStorage.removeItem('buildrush-admin');
}

export function isAdmin() {
    return localStorage.getItem('buildrush-admin') === 'true';
}

export default {
    createParticipant, getCurrentParticipantId, setCurrentParticipantId,
    saveProject, loadProject, submitProject, isSubmitted,
    getAllSubmissions, getAllParticipants, saveScore, getScore, getLeaderboard,
    signInAdmin, signOutAdmin, isAdmin
};
