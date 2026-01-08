import React, { useState, useEffect, useRef } from "react";
import "./AdminDashboard.css";
import { getAdminStats, getUsers, adminLogout, getCurrentAdmin, getAdminCourses, addAdminCourse, deleteAdminCourse } from "../services/adminApi";

const AdminDashboard = ({ admin: initialAdmin, onLogout }) => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(false);
    const [admin, setAdmin] = useState(initialAdmin || null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [courses, setCourses] = useState([]);
    const [courseForm, setCourseForm] = useState({
        title: '', stream: '', url: '', icon: '📚', lessons: 5, hours: 2, color: '#667eea'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const itemsPerPage = 8;

    // Ref for scrolling to analytics
    const analyticsRef = useRef(null);

    const scrollToAnalytics = () => {
        analyticsRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                setLoading(true);
                const [statsRes, adminRes] = await Promise.all([
                    getAdminStats(),
                    getCurrentAdmin()
                ]);

                if (statsRes.success) setStats(statsRes.stats);
                if (adminRes.success) setAdmin(adminRes.admin);

                await Promise.all([
                    fetchUsers(1, searchQuery),
                    fetchCourses()
                ]);
            } catch (err) {
                console.error('Failed to load dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };

        loadDashboardData();
    }, [searchQuery]);

    const fetchCourses = async () => {
        try {
            const res = await getAdminCourses();
            if (res.success) {
                setCourses(res.courses);
            } else {
                console.warn('API returned success:false for courses:', res.message);
            }
        } catch (err) {
            console.error('Failed to fetch courses:', err);
        }
    };

    const formatYoutubeUrl = (url) => {
        if (!url) return '';
        // If it's already an embed URL, leave it
        if (url.includes('/embed/')) return url;

        // Handle standard watch?v= URLs
        const watchMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/\s]+)/);
        if (watchMatch && watchMatch[1]) {
            return `https://www.youtube.com/embed/${watchMatch[1]}`;
        }

        return url;
    };

    const fetchUsers = async (page, search) => {
        try {
            setUsersLoading(true);
            const res = await getUsers(page, itemsPerPage, search);
            if (res.success) {
                setUsers(res.users);
                setTotalPages(res.pagination.totalPages);
            }
        } catch (err) {
            console.error('Failed to fetch users:', err);
        } finally {
            setUsersLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            if (onLogout) {
                // Let the parent App.js handle logout & state cleanup
                await onLogout();
            } else {
                // Fallback for standalone usage
                await adminLogout();
                window.location.reload();
            }
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        fetchUsers(1, query);
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        fetchUsers(page, searchQuery);
    };

    const handleCourseSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Auto-format the URL before sending to backend
            const formattedForm = {
                ...courseForm,
                url: formatYoutubeUrl(courseForm.url)
            };

            const res = await addAdminCourse(formattedForm);
            if (res.success) {
                setCourseForm({ title: '', stream: '', url: '', icon: '📚', lessons: 5, hours: 2, color: '#667eea' });
                await fetchCourses();
                alert("Course added successfully!");
            }
        } catch (err) {
            console.error('Add course failed:', err);
            alert("Failed to add course.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!window.confirm("Are you sure you want to delete this course?")) return;
        try {
            const res = await deleteAdminCourse(id);
            if (res.success) {
                await fetchCourses();
            }
        } catch (err) {
            console.error('Delete course failed:', err);
        }
    };

    // SVG Line Chart Component for Job Roles
    const LineChart = ({ data }) => {
        if (!data || data.length === 0) return null;

        const max = Math.max(...data.map(d => Number(d.count)));
        const paddingX = 80;
        const paddingY = 60;
        const width = 1000;
        const height = 300;

        const points = data.map((d, i) => ({
            x: paddingX + (i * (width - 2 * paddingX)) / (data.length - 1 || 1),
            y: height - paddingY - (Number(d.count) / (max || 1)) * (height - 2 * paddingY)
        }));

        const d = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;

        return (
            <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="analytics-svg">
                <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#667eea" />
                        <stop offset="100%" stopColor="#764ba2" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                <path d={d} fill="none" stroke="url(#lineGradient)" strokeWidth="4" filter="url(#glow)" className="chart-line-path" />
                {points.map((p, i) => (
                    <g key={i} className="chart-point-group">
                        <circle cx={p.x} cy={p.y} r="6" fill="#171221" stroke="#667eea" strokeWidth="2" />
                        <text x={p.x} y={p.y - 15} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{data[i].count}</text>
                        {/* Job Role Name Labels BELOW the points */}
                        <text
                            x={p.x}
                            y={height - 15}
                            textAnchor="middle"
                            fill="#a0aec0"
                            fontSize="12"
                            fontWeight="600"
                            className="chart-axis-label"
                        >
                            {data[i].job_role}
                        </text>
                    </g>
                ))}
            </svg>
        );
    };

    // Tiny Sparkline for stat cards
    const Sparkline = ({ color }) => (
        <svg width="60" height="30" viewBox="0 0 60 30" className="sparkline">
            <path
                d="M 0 25 L 10 15 L 20 20 L 30 5 L 40 15 L 50 10 L 60 20"
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );

    if (loading) {
        return (
            <div className="admin-dashboard dark-theme no-sidebar">
                <div className="admin-loading">
                    <div className="admin-spinner-large"></div>
                    <p>Initializing Paronia System...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-dashboard dark-theme no-sidebar">
            {/* Sidebar Removed */}

            {/* Main Content Area */}
            <main className="admin-content full-width">
                <header className="content-search-header justified-end">
                    <div className="header-welcome-msg">
                        <span>Hello Admin</span>
                    </div>
                    <div className="header-actions">
                        <div className="user-profile-mini">
                            <img src={admin?.picture || "https://ui-avatars.com/api/?name=Admin"} alt="Admin" />
                        </div>
                        <button className="header-logout-btn" onClick={handleLogout}>Logout</button>
                    </div>
                </header>

                <div className="dashboard-scrollable">
                    {/* Hero Banner */}
                    <section className="hero-banner">
                        <div className="hero-text">
                            <span className="hero-label">CAREER GUIDANCE 2.0</span>
                            <h1>Your Gateway into <span className="text-gradient">Professional Success</span></h1>
                            <p>HireIQ is a career platform. We make career guidance accessible.</p>
                            <button className="hero-btn" onClick={scrollToAnalytics}>Explore Analytics</button>
                        </div>
                        <div className="hero-visual">
                            <div className="floating-shape cube"></div>
                            <div className="floating-shape sphere"></div>
                            <div className="floating-shape pyramid"></div>
                        </div>
                    </section>

                    {/* Market/Stats Overview */}
                    <section className="market-overview-grid">
                        <div className="market-card">
                            <div className="market-icon user-icon">👤</div>
                            <div className="market-info">
                                <span className="market-pair">TOTAL USERS</span>
                                <div className="market-price-row">
                                    <span className="market-price">{stats?.totalUsers || 0}</span>
                                    <span className="market-trend up">↑ 12%</span>
                                </div>
                                <Sparkline color="#667eea" />
                            </div>
                        </div>
                        <div className="market-card">
                            <div className="market-icon analyses-icon">📑</div>
                            <div className="market-info">
                                <span className="market-pair">ANALYSES</span>
                                <div className="market-price-row">
                                    <span className="market-price">{stats?.totalAnalyses || 0}</span>
                                    <span className="market-trend up">↑ 8.4%</span>
                                </div>
                                <Sparkline color="#f093fb" />
                            </div>
                        </div>
                        <div className="market-card">
                            <div className="market-icon recent-icon">⚡</div>
                            <div className="market-info">
                                <span className="market-pair">RECENT</span>
                                <div className="market-price-row">
                                    <span className="market-price">{stats?.recentAnalyses || 0}</span>
                                    <span className="market-trend down">↓ 2.1%</span>
                                </div>
                                <Sparkline color="#4facfe" />
                            </div>
                        </div>
                        <div className="market-card">
                            <div className="market-icon job-icon">💼</div>
                            <div className="market-info">
                                <span className="market-pair">JOB ROLES</span>
                                <div className="market-price-row">
                                    <span className="market-price">{stats?.uniqueJobRoles || 0}</span>
                                    <span className="market-trend up">↑ 5.2%</span>
                                </div>
                                <Sparkline color="#43e97b" />
                            </div>
                        </div>
                    </section>

                    {/* Main Analytics Row */}
                    <div className="analytics-row single-col" ref={analyticsRef}>
                        <div className="card-glass market-trend-large">
                            <div className="card-header">
                                <div className="header-title-group">
                                    <h2>Job Market Overview</h2>
                                    <div className="live-status">
                                        <span className="pulse-dot"></span>
                                        <span className="live-text">Live Tracking</span>
                                    </div>
                                </div>
                            </div>
                            <div className="chart-container">
                                <LineChart data={stats?.topJobRoles} />
                            </div>
                        </div>
                    </div>

                    {/* Users Table Alternative */}
                    <section className="card-glass users-trend-section">
                        <div className="card-header">
                            <h2>Recent User Trends</h2>
                            <div className="admin-search-box-mini">
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchQuery}
                                    onChange={handleSearch}
                                />
                            </div>
                        </div>
                        <div className="trend-table">
                            {usersLoading ? (
                                <div className="trend-loading">Loading users...</div>
                            ) : (
                                <>
                                    <div className="trend-header">
                                        <span>Name</span>
                                        <span>Email</span>
                                        <span>Status</span>
                                    </div>
                                    <div className="trend-body">
                                        {users.length === 0 ? (
                                            <div className="trend-empty">No results found</div>
                                        ) : (
                                            users.map(user => (
                                                <div key={user.id} className="trend-row">
                                                    <div className="trend-user-info">
                                                        <div className="trend-avatar">
                                                            {user.picture ? <img src={user.picture} alt="u" /> : <span>{user.name?.charAt(0)}</span>}
                                                        </div>
                                                        <span>{user.name}</span>
                                                    </div>
                                                    <span className="trend-email">{user.email}</span>
                                                    <span className="trend-status active">Active</span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="trend-pagination">
                                <button
                                    onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                    disabled={currentPage === 1}
                                    className="page-btn-glass"
                                >
                                    Prev
                                </button>
                                <span className="page-indicator">Page {currentPage} of {totalPages}</span>
                                <button
                                    onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                    disabled={currentPage === totalPages}
                                    className="page-btn-glass"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </section>

                    {/* Course Management Section */}
                    <section className="card-glass courses-management-section">
                        <div className="card-header">
                            <div className="header-title-group">
                                <h2>Manage Career Courses</h2>
                                <span className="admin-badge">ADMIN CONTROL</span>
                            </div>
                        </div>

                        <div className="course-mgmt-grid">
                            {/* Course Form */}
                            <div className="course-add-form-container">
                                <h3>Add New Course</h3>
                                <form onSubmit={handleCourseSubmit} className="course-glass-form">
                                    <div className="input-group-row">
                                        <div className="input-field">
                                            <label>Course Title</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Master React in 30 Days"
                                                value={courseForm.title}
                                                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="input-field">
                                            <label>Stream (Job Role)</label>
                                            <select
                                                required
                                                value={courseForm.stream}
                                                onChange={(e) => setCourseForm({ ...courseForm, stream: e.target.value })}
                                            >
                                                <option value="">Select Stream</option>
                                                {stats?.topJobRoles?.map(role => (
                                                    <option key={role.job_role} value={role.job_role}>
                                                        {role.job_role} {role.count > 5 ? '🔥 (Trending)' : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="input-field">
                                        <label>YouTube Embed URL</label>
                                        <input
                                            type="url"
                                            placeholder="https://www.youtube.com/embed/..."
                                            value={courseForm.url}
                                            onChange={(e) => setCourseForm({ ...courseForm, url: e.target.value })}
                                            required
                                        />
                                        <small className="input-hint">Must be an embed link (e.g. /embed/ID)</small>
                                    </div>

                                    <div className="input-group-row quad">
                                        <div className="input-field">
                                            <label>Icon</label>
                                            <input
                                                type="text"
                                                value={courseForm.icon}
                                                onChange={(e) => setCourseForm({ ...courseForm, icon: e.target.value })}
                                            />
                                        </div>
                                        <div className="input-field">
                                            <label>Lessons</label>
                                            <input
                                                type="number"
                                                value={courseForm.lessons}
                                                onChange={(e) => setCourseForm({ ...courseForm, lessons: e.target.value })}
                                            />
                                        </div>
                                        <div className="input-field">
                                            <label>Hours</label>
                                            <input
                                                type="number"
                                                value={courseForm.hours}
                                                onChange={(e) => setCourseForm({ ...courseForm, hours: e.target.value })}
                                            />
                                        </div>
                                        <div className="input-field">
                                            <label>Color</label>
                                            <input
                                                type="color"
                                                value={courseForm.color}
                                                onChange={(e) => setCourseForm({ ...courseForm, color: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <button type="submit" className="add-course-btn" disabled={isSubmitting}>
                                        {isSubmitting ? 'Processing...' : 'Deploy Course Now'}
                                    </button>
                                </form>
                            </div>

                            {/* Existing Courses List */}
                            <div className="existing-courses-container">
                                <h3>Active Courses ({courses.length})</h3>
                                <div className="admin-course-list">
                                    {courses.length === 0 ? (
                                        <div className="empty-state">No courses added yet.</div>
                                    ) : (
                                        courses.map(course => (
                                            <div key={course.id} className="admin-course-item">
                                                <div className="admin-course-meta">
                                                    <span className="course-icon">{course.icon}</span>
                                                    <div className="course-text">
                                                        <h4>{course.title}</h4>
                                                        <span className="course-stream-tag">{course.stream}</span>
                                                    </div>
                                                </div>
                                                <button
                                                    className="delete-course-btn"
                                                    onClick={() => handleDeleteCourse(course.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
