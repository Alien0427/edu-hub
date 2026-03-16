// src/utils/progress.js
// ── localStorage-based progress store ────────────────────────
// Stores completed lesson IDs per "course" key.
// Format in localStorage:  eduhub_progress = { "p1": ["l1","l2"], "p2": ["l3"] }

const KEY = 'eduhub_progress';

const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); }
    catch { return {}; }
};

const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { console.warn('localStorage write failed'); }
};

// ── COURSE-LEVEL PROGRESS ─────────────────────────────────────
export const getCompletedLessons = (courseId) => {
    const data = load();
    return new Set(data[courseId] || []);
};

export const markLessonComplete = (courseId, lessonId) => {
    const data = load();
    const set  = new Set(data[courseId] || []);
    set.add(lessonId);
    data[courseId] = [...set];
    save(data);
    return set;
};

export const unmarkLessonComplete = (courseId, lessonId) => {
    const data = load();
    const set  = new Set(data[courseId] || []);
    set.delete(lessonId);
    data[courseId] = [...set];
    save(data);
    return set;
};

// ── GLOBAL STATS (for My Progress page) ──────────────────────
export const getGlobalStats = (allCourseIds, totalLessons) => {
    const data = load();
    let totalCompleted = 0;
    let coursesFullyDone = 0;

    allCourseIds.forEach(cid => {
        const done = (data[cid] || []).length;
        totalCompleted += done;
        if (totalLessons[cid] && done >= totalLessons[cid]) coursesFullyDone++;
    });

    return { totalCompletedLessons: totalCompleted, coursesCompleted: coursesFullyDone };
};

// ── PER-COURSE PROGRESS % ─────────────────────────────────────
export const getCourseProgress = (courseId, totalLessonCount) => {
    const data   = load();
    const done   = (data[courseId] || []).length;
    if (!totalLessonCount) return 0;
    return Math.round((done / totalLessonCount) * 100);
};
