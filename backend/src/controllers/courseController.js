// ============================================================
// IN-MEMORY MOCK STORES (no PostgreSQL needed)
// ============================================================
const mockCourses = [
    { id: 'c1', title: 'Advanced React Patterns', description: 'Master React internals', price: 89.99, category: 'Web Development', status: 'published', instructorId: null, students: 840, modules: [] },
    { id: 'c2', title: 'UI/UX Design for SaaS', description: 'Design professional SaaS products', price: 49.99, category: 'Design', status: 'draft', instructorId: null, students: 0, modules: [] }
];

// ── GET /api/courses — list all courses for this instructor
exports.getCourses = (req, res) => {
    const instructorCourses = mockCourses.filter(c => c.instructorId === req.user.id || c.instructorId === null);
    res.json({ courses: instructorCourses });
};

// ── POST /api/courses — create or save a course
exports.saveCourse = (req, res) => {
    const { id, title, description, price, category, modules, status } = req.body;

    if (!title) return res.status(400).json({ message: 'Course title is required.' });

    if (id) {
        // Update existing
        const idx = mockCourses.findIndex(c => c.id === id);
        if (idx === -1) return res.status(404).json({ message: 'Course not found.' });
        mockCourses[idx] = { ...mockCourses[idx], title, description, price, category, modules: modules || [], status: status || 'draft' };
        console.log(`\n✅ [MOCK DB] Course updated: "${title}" (${status || 'draft'})`);
        return res.json({ message: `Course ${status === 'published' ? 'published' : 'saved as draft'} successfully!`, course: mockCourses[idx] });
    } else {
        // Create new
        const newCourse = {
            id: `c${Date.now()}`,
            title, description,
            price: parseFloat(price) || 0,
            category: category || 'Web Development',
            status: status || 'draft',
            instructorId: req.user.id,
            students: 0,
            modules: modules || [],
            createdAt: new Date().toISOString()
        };
        mockCourses.push(newCourse);
        console.log(`\n✅ [MOCK DB] Course created: "${title}" (${status || 'draft'})`);
        return res.status(201).json({ message: `Course ${status === 'published' ? 'published' : 'saved as draft'} successfully!`, course: newCourse });
    }
};

// ── DELETE /api/courses/:id
exports.deleteCourse = (req, res) => {
    const idx = mockCourses.findIndex(c => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Course not found.' });
    const deleted = mockCourses.splice(idx, 1)[0];
    res.json({ message: `Course "${deleted.title}" deleted.` });
};

// ── GET /api/analytics/instructor — instructor analytics from mock store
exports.getInstructorAnalytics = (req, res) => {
    const courses = mockCourses.filter(c => c.instructorId === req.user.id || c.instructorId === null);
    const totalStudents = courses.reduce((sum, c) => sum + (c.students || 0), 0);
    const totalRevenue = courses.reduce((sum, c) => sum + ((c.price || 0) * (c.students || 0)), 0);
    const publishedCourses = courses.filter(c => c.status === 'published').length;

    res.json({
        totalRevenue: Math.round(totalRevenue),
        totalEnrollments: totalStudents,
        activeCourses: publishedCourses,
        courses
    });
};

// ── GET /api/analytics/student — student analytics
exports.getStudentAnalytics = (req, res) => {
    // In a real app this would query enrollment/progress tables.
    // For mock mode we return simulated data based on the logged-in user.
    res.json({
        hoursThisWeek: 19.5,
        coursesCompleted: 8,
        currentStreak: 14,
        weeklyHours: [
            { day: 'Mon', hours: 1.5 },
            { day: 'Tue', hours: 2.0 },
            { day: 'Wed', hours: 0.8 },
            { day: 'Thu', hours: 3.5 },
            { day: 'Fri', hours: 2.2 },
            { day: 'Sat', hours: 4.0 },
            { day: 'Sun', hours: 5.5 }
        ],
        completedByMonth: [
            { month: 'Jan', courses: 1 },
            { month: 'Feb', courses: 2 },
            { month: 'Mar', courses: 1 },
            { month: 'Apr', courses: 4 }
        ]
    });
};
