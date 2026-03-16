import React, { useState, useRef, useCallback } from 'react';
import { GripVertical, Plus, Trash2, UploadCloud, FileVideo, CheckCircle2, X, Image } from 'lucide-react';
import './Instructor.css';

// ── In-memory mock save ──────────────────────────────────────
let mockIdCounter = 100;

// ── Helper: human-readable file size ────────────────────────
const fmtSize = (bytes) => {
    if (bytes < 1024)        return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const CourseBuilder = () => {
    const [courseId,    setCourseId]    = useState(null);
    const [title,       setTitle]       = useState('');
    const [description, setDescription] = useState('');
    const [price,       setPrice]       = useState('');
    const [category,    setCategory]    = useState('Web Development');
    const [modules,     setModules]     = useState([
        { id: 1, title: 'Introduction', lessons: [{ id: 101, title: 'Welcome to the Course', status: 'empty', videoFile: null }] }
    ]);
    const [saving,      setSaving]      = useState(false);
    const [toast,       setToast]       = useState(null);

    // ── Thumbnail state ──────────────────────────────────────
    const [thumbnail,   setThumbnail]   = useState(null);  // { url, name, size }
    const [thumbDrag,   setThumbDrag]   = useState(false);
    const thumbInputRef = useRef(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    // ── Thumbnail handlers ───────────────────────────────────
    const handleThumbnailFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) { showToast('Please select an image file.', 'error'); return; }
        if (file.size > 5 * 1024 * 1024)    { showToast('Image must be under 5 MB.',    'error'); return; }
        const url = URL.createObjectURL(file);
        setThumbnail({ url, name: file.name, size: fmtSize(file.size) });
        showToast(`✅ Thumbnail selected: ${file.name}`);
    };

    const onThumbInputChange = (e) => handleThumbnailFile(e.target.files[0]);

    const onThumbDrop = (e) => {
        e.preventDefault();
        setThumbDrag(false);
        handleThumbnailFile(e.dataTransfer.files[0]);
    };

    const clearThumbnail = () => {
        if (thumbnail?.url) URL.revokeObjectURL(thumbnail.url);
        setThumbnail(null);
        if (thumbInputRef.current) thumbInputRef.current.value = '';
    };

    // ── Video attach per lesson ──────────────────────────────
    // Store one ref per lesson id using a ref-map pattern
    const videoInputRefs = useRef({});

    const getVideoRef = (lessonId) => {
        if (!videoInputRefs.current[lessonId]) {
            // lazily create a DOM input element
            const input = document.createElement('input');
            input.type   = 'file';
            input.accept = 'video/*';
            input.style  = 'display:none';
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (!file) return;
                // Find which module+lesson this belongs to (scan all modules)
                setModules(prev => prev.map(mod => ({
                    ...mod,
                    lessons: mod.lessons.map(l =>
                        l.id === lessonId
                            ? { ...l, status: 'uploaded', videoFile: { name: file.name, size: fmtSize(file.size) } }
                            : l
                    )
                })));
                showToast(`🎬 Video attached: ${file.name}`);
                input.value = ''; // reset so same file can be re-selected
            };
            document.body.appendChild(input);
            videoInputRefs.current[lessonId] = input;
        }
        return videoInputRefs.current[lessonId];
    };

    const handleAttachVideo = (lessonId) => {
        getVideoRef(lessonId).click();
    };

    const handleDetachVideo = (moduleId, lessonId) => {
        setModules(prev => prev.map(mod =>
            mod.id === moduleId
                ? { ...mod, lessons: mod.lessons.map(l =>
                    l.id === lessonId ? { ...l, status: 'empty', videoFile: null } : l) }
                : mod
        ));
    };

    // ── Module / Lesson CRUD ─────────────────────────────────
    const addModule = () =>
        setModules(prev => [...prev, { id: Date.now(), title: 'New Module', lessons: [] }]);

    const deleteModule = (moduleId) =>
        setModules(prev => prev.filter(m => m.id !== moduleId));

    const updateModuleTitle = (moduleId, val) =>
        setModules(prev => prev.map(m => m.id === moduleId ? { ...m, title: val } : m));

    const addLesson = (moduleId) =>
        setModules(prev => prev.map(mod =>
            mod.id === moduleId
                ? { ...mod, lessons: [...mod.lessons, { id: Date.now(), title: 'New Lesson', status: 'empty', videoFile: null }] }
                : mod
        ));

    const deleteLesson = (moduleId, lessonId) =>
        setModules(prev => prev.map(mod =>
            mod.id === moduleId
                ? { ...mod, lessons: mod.lessons.filter(l => l.id !== lessonId) }
                : mod
        ));

    const updateLessonTitle = (moduleId, lessonId, val) =>
        setModules(prev => prev.map(mod =>
            mod.id === moduleId
                ? { ...mod, lessons: mod.lessons.map(l => l.id === lessonId ? { ...l, title: val } : l) }
                : mod
        ));

    // ── Save (mock) ──────────────────────────────────────────
    const handleSave = async (publishStatus) => {
        if (!title.trim()) { showToast('Please enter a course title.', 'error'); return; }
        setSaving(true);
        await new Promise(r => setTimeout(r, 600));
        const id = courseId || String(++mockIdCounter);
        setCourseId(id);
        const verb = publishStatus === 'published' ? '🚀 Published' : '💾 Draft saved';
        showToast(`${verb}: "${title}"`);
        setSaving(false);
    };

    // ── Render ───────────────────────────────────────────────
    return (
        <div className="builder-content">

            {/* ── Toast ─────────────────────────────────── */}
            {toast && (
                <div style={{
                    position:'fixed', top:'1.5rem', right:'1.5rem', zIndex:9999,
                    padding:'0.9rem 1.5rem', borderRadius:'0.5rem', fontWeight:700,
                    fontFamily:'Inter,sans-serif', fontSize:'0.875rem',
                    background: toast.type === 'success' ? '#10B981' : '#EF4444',
                    color:'white', boxShadow:'0 4px 16px rgba(0,0,0,0.18)',
                    maxWidth:'320px', lineHeight:1.5
                }}>
                    {toast.message}
                </div>
            )}

            {/* ── Header ────────────────────────────────── */}
            <header className="page-header">
                <div>
                    <h1 className="page-title">Course Builder</h1>
                    <p className="page-subtitle">Design your curriculum and attach video content.</p>
                </div>
                <div className="header-actions">
                    <button className="secondary-btn" onClick={() => handleSave('draft')} disabled={saving}>
                        {saving ? 'Saving…' : 'Save Draft'}
                    </button>
                    <button className="primary-btn" onClick={() => handleSave('published')} disabled={saving}>
                        {saving ? 'Publishing…' : 'Publish Course'}
                    </button>
                </div>
            </header>

            <div className="builder-grid">

                {/* ════════════════════════════════════════
                    LEFT — Course Details
                ════════════════════════════════════════ */}
                <div className="saas-card">
                    <h3 className="card-title">Course Details</h3>
                    <div className="saas-form">

                        <div className="input-group">
                            <label>Course Title *</label>
                            <input type="text" className="saas-input"
                                placeholder="e.g. Masterclass on Next.js"
                                value={title} onChange={e => setTitle(e.target.value)} />
                        </div>

                        <div className="input-group">
                            <label>Description</label>
                            <textarea className="saas-textarea" rows={4}
                                placeholder="What will students learn?"
                                value={description} onChange={e => setDescription(e.target.value)} />
                        </div>

                        <div className="input-row">
                            <div className="input-group">
                                <label>Price ($)</label>
                                <input type="number" className="saas-input" placeholder="49.99"
                                    value={price} onChange={e => setPrice(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Category</label>
                                <select className="saas-select" value={category} onChange={e => setCategory(e.target.value)}>
                                    <option>Web Development</option>
                                    <option>Design</option>
                                    <option>Business</option>
                                    <option>Data Science</option>
                                    <option>Marketing</option>
                                    <option>AI / ML</option>
                                    <option>DevOps</option>
                                </select>
                            </div>
                        </div>

                        {/* ── Thumbnail upload ──────────────── */}
                        <div className="input-group">
                            <label>Course Thumbnail</label>

                            {/* Hidden real file input */}
                            <input
                                ref={thumbInputRef}
                                type="file"
                                accept="image/*"
                                style={{ display:'none' }}
                                onChange={onThumbInputChange}
                            />

                            {thumbnail ? (
                                /* Preview once selected */
                                <div style={{ position:'relative', border:'1.5px solid #E2E8F0', borderRadius:'0.5rem', overflow:'hidden' }}>
                                    <img src={thumbnail.url} alt="thumbnail preview"
                                        style={{ width:'100%', height:'160px', objectFit:'cover', display:'block' }} />
                                    <div style={{ padding:'0.6rem 0.85rem', background:'#F8FAFC', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                                        <span style={{ fontSize:'0.78rem', color:'#374151', fontWeight:600 }}>
                                            <Image size={12} style={{ display:'inline', marginRight:4 }}/>
                                            {thumbnail.name} · {thumbnail.size}
                                        </span>
                                        <div style={{ display:'flex', gap:'0.4rem' }}>
                                            <button className="text-btn" onClick={() => thumbInputRef.current?.click()}>Change</button>
                                            <button className="action-icon text-danger" onClick={clearThumbnail}><X size={14}/></button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Drop zone — click OR drag */
                                <div
                                    className="file-upload-zone"
                                    style={{ borderColor: thumbDrag ? '#2563EB' : undefined, background: thumbDrag ? '#EFF6FF' : undefined }}
                                    onClick={() => thumbInputRef.current?.click()}
                                    onDragOver={(e) => { e.preventDefault(); setThumbDrag(true); }}
                                    onDragLeave={() => setThumbDrag(false)}
                                    onDrop={onThumbDrop}
                                >
                                    <UploadCloud className="upload-icon" style={{ color: thumbDrag ? '#2563EB' : undefined }} />
                                    <span style={{ fontWeight: 600 }}>Click or drag image to upload</span>
                                    <span className="upload-hint">JPG, PNG, WebP · 16:9 ratio · Max 5 MB</span>
                                </div>
                            )}
                        </div>

                    </div>
                </div>

                {/* ════════════════════════════════════════
                    RIGHT — Curriculum Builder
                ════════════════════════════════════════ */}
                <div className="curr-builder">
                    <div className="curr-header">
                        <h3 className="card-title">Curriculum Structure</h3>
                        <button onClick={addModule} className="icon-btn-text">
                            <Plus size={16}/> Add Module
                        </button>
                    </div>

                    <div className="modules-container">
                        {modules.map((mod, index) => (
                            <div key={mod.id} className="module-block">

                                {/* Module header */}
                                <div className="module-header drag-item">
                                    <div className="drag-handle"><GripVertical size={18}/></div>
                                    <div className="module-title-input">
                                        <span className="module-tag">Module {index + 1}:</span>
                                        <input type="text" className="inline-edit"
                                            value={mod.title}
                                            onChange={e => updateModuleTitle(mod.id, e.target.value)} />
                                    </div>
                                    <button className="action-icon text-danger" onClick={() => deleteModule(mod.id)}>
                                        <Trash2 size={16}/>
                                    </button>
                                </div>

                                {/* Lessons */}
                                <div className="lessons-list">
                                    {mod.lessons.map(lesson => (
                                        <div key={lesson.id} className="lesson-block drag-item">
                                            <div className="drag-handle"><GripVertical size={16}/></div>

                                            <div className="lesson-content">
                                                {/* Lesson title */}
                                                <input type="text" className="inline-edit lesson-input"
                                                    value={lesson.title}
                                                    onChange={e => updateLessonTitle(mod.id, lesson.id, e.target.value)} />

                                                {/* ── Attach Video button ─────────────── */}
                                                {lesson.status === 'uploaded' ? (
                                                    /* Uploaded state — show filename + detach */
                                                    <div style={{ display:'flex', alignItems:'center', gap:'0.35rem' }}>
                                                        <div className="inline-upload success">
                                                            <CheckCircle2 size={14}/>
                                                            <span title={lesson.videoFile?.name}>
                                                                {lesson.videoFile?.name?.length > 18
                                                                    ? lesson.videoFile.name.slice(0,15) + '…'
                                                                    : lesson.videoFile?.name || 'Uploaded'}
                                                                {lesson.videoFile?.size && ` · ${lesson.videoFile.size}`}
                                                            </span>
                                                        </div>
                                                        {/* X to detach */}
                                                        <button
                                                            className="action-icon text-danger"
                                                            title="Remove video"
                                                            onClick={() => handleDetachVideo(mod.id, lesson.id)}
                                                            style={{ padding:'0.2rem' }}
                                                        >
                                                            <X size={13}/>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    /* Empty state — open file picker on click */
                                                    <button
                                                        className="inline-upload"
                                                        onClick={() => handleAttachVideo(lesson.id)}
                                                        type="button"
                                                    >
                                                        <FileVideo size={14}/>
                                                        <span>Attach Video</span>
                                                    </button>
                                                )}
                                            </div>

                                            <button className="action-icon text-danger"
                                                onClick={() => deleteLesson(mod.id, lesson.id)}>
                                                <Trash2 size={14}/>
                                            </button>
                                        </div>
                                    ))}

                                    <button onClick={() => addLesson(mod.id)} className="add-lesson-btn">
                                        <Plus size={14}/> Add Lesson
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CourseBuilder;
