const pool = require('../config/db');

// @desc    Update or create a student's progress for a specific lesson
// @route   POST /api/progress/:lessonId
// @access  Private (Student)
exports.updateLessonProgress = async (req, res) => {
    const lessonId = req.params.lessonId;
    const { status } = req.body; // Expecting 'Not Started', 'In Progress', or 'Completed'
    const studentId = req.user.id;

    try {
        // 1. Get the enrollment ID for this student and the course this lesson belongs to
        const enrollmentQuery = `
            SELECT e.enrollment_id 
            FROM enrollments e
            JOIN courses c ON e.course_id = c.course_id
            JOIN modules m ON c.course_id = m.course_id
            JOIN lessons l ON m.module_id = l.module_id
            WHERE e.student_id = $1 AND l.lesson_id = $2
        `;
        const enrollmentResult = await pool.query(enrollmentQuery, [studentId, lessonId]);

        if (enrollmentResult.rows.length === 0) {
            return res.status(403).json({ message: 'Not enrolled in this course or lesson not found' });
        }

        const enrollmentId = enrollmentResult.rows[0].enrollment_id;
        const completionDate = status === 'Completed' ? new Date() : null;

        // 2. Upsert the progress tracking row
        const upsertQuery = `
            INSERT INTO progress_tracking (enrollment_id, lesson_id, status, last_accessed, completion_date)
            VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4)
            ON CONFLICT (enrollment_id, lesson_id) 
            DO UPDATE SET 
                status = EXCLUDED.status,
                last_accessed = CURRENT_TIMESTAMP,
                completion_date = EXCLUDED.completion_date
            RETURNING *;
        `;
        const result = await pool.query(upsertQuery, [enrollmentId, lessonId, status, completionDate]);

        res.json({ message: 'Progress updated', progress: result.rows[0] });

    } catch (error) {
        console.error('Error updating progress:', error);
        res.status(500).json({ message: 'Server error tracking progress' });
    }
};
