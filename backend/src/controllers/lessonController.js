const pool = require('../config/db');

// Mock data structures for external Video Hosting URLs
/*
Example Payload from frontend creating a lesson with an external video provider:
{
    "title": "Introduction to React",
    "contentText": "In this lesson, we will cover the basics of React...",
    "videoUrl": "https://player.vimeo.com/video/512344331", // External hosted video
    "videoMeta": {
        "provider": "vimeo",
        "durationSeconds": 600,
        "thumbnail": "https://i.vimeocdn.com/video/example_thumbnail.jpg"
    },
    "orderIndex": 1
}
*/

// @desc    Create a new lesson
// @route   POST /api/modules/:moduleId/lessons
// @access  Private (Instructor/Admin)
exports.createLesson = async (req, res) => {
    const moduleId = req.params.moduleId;
    const { title, contentText, videoUrl, orderIndex } = req.body;

    try {
        // Authorization check should be done to ensure user owns the parent course
        // Leaving detailed auth checks out for brevity, assuming middleware does heavy lifting

        const query = `
            INSERT INTO lessons (module_id, title, content_text, video_url, order_index)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
        `;
        const result = await pool.query(query, [moduleId, title, contentText, videoUrl, orderIndex]);
        res.status(201).json({ message: 'Lesson created', lesson: result.rows[0] });
    } catch (error) {
        console.error('Error creating lesson:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get detailed lesson content (for enrolled students)
// @route   GET /api/lessons/:id
// @access  Private (Enrolled Students / Instructor)
exports.getLessonContent = async (req, res) => {
    const lessonId = req.params.id;
    // const userId = req.user.id;

    try {
        // 1. We would check if userId is enrolled in the course that owns this lesson, or is the instructor.
        // For now, we'll just return the content.

        const query = 'SELECT * FROM lessons WHERE lesson_id = $1';
        const result = await pool.query(query, [lessonId]);

        if (result.rows.length === 0) return res.status(404).json({ message: 'Lesson not found' });

        res.json({ lesson: result.rows[0] });
    } catch (error) {
        console.error('Error fetching lesson:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a lesson
// @route   PUT /api/lessons/:id
// @access  Private (Instructor/Admin)
exports.updateLesson = async (req, res) => {
    const lessonId = req.params.id;
    const { title, contentText, videoUrl, orderIndex } = req.body;

    try {
        const updateQuery = `
            UPDATE lessons 
            SET title = COALESCE($1, title), 
                content_text = COALESCE($2, content_text), 
                video_url = COALESCE($3, video_url),
                order_index = COALESCE($4, order_index),
                updated_at = CURRENT_TIMESTAMP
            WHERE lesson_id = $5
            RETURNING *;
        `;
        const result = await pool.query(updateQuery, [title, contentText, videoUrl, orderIndex, lessonId]);
        
        if (result.rows.length === 0) return res.status(404).json({ message: 'Lesson not found' });

        res.json({ message: 'Lesson updated', lesson: result.rows[0] });
    } catch (error) {
        console.error('Error updating lesson:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a lesson
// @route   DELETE /api/lessons/:id
// @access  Private (Instructor/Admin)
exports.deleteLesson = async (req, res) => {
    const lessonId = req.params.id;

    try {
        const result = await pool.query('DELETE FROM lessons WHERE lesson_id = $1 RETURNING *', [lessonId]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Lesson not found' });
        
        res.json({ message: 'Lesson deleted successfully' });
    } catch (error) {
        console.error('Error deleting lesson:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
