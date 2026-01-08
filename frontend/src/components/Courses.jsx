import React, { useState, useEffect } from "react";
import "./Courses.css";
import CoursePlayer from "./CoursePlayer";
import { getCourses } from "../services/api";

const Courses = ({ onBack }) => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const res = await getCourses();
        if (res.success) {
          // Map backend data to the format expected by the UI
          const formattedCourses = res.courses.map(course => ({
            ...course,
            // Backend storage uses 'hours' and 'lessons', which match the component
            // We ensure they are numbers for the stats calculation
            lessons: Number(course.lessons),
            hours: Number(course.hours),
            // The url from database is expected to be an embed URL
            videos: [
              {
                id: 1,
                title: `01 - ${course.title}`,
                duration: `${course.hours}:00`,
                url: course.url
              }
            ]
          }));
          setCourses(formattedCourses);
        }
      } catch (err) {
        console.error("Failed to fetch courses:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const totalLessons = courses.reduce((sum, c) => sum + (c.lessons || 0), 0);
  const totalHours = courses.reduce((sum, c) => sum + (c.hours || 0), 0);

  if (selectedCourse) {
    return (
      <CoursePlayer
        course={selectedCourse}
        onBack={() => setSelectedCourse(null)}
      />
    );
  }

  return (
    <div className="courses-container">
      <div className="courses-header">
        <button onClick={onBack} className="back-btn-courses">
          ← Back
        </button>
        <h1>📚 My Courses</h1>
        <div className="search-box">
          <input type="text" placeholder="Search course & class" />
        </div>
      </div>

      <div className="courses-stats">
        <div className="stat-badge">
          <span className="stat-number">{courses.length}</span>
          <span className="stat-label">Total Courses</span>
        </div>
        <div className="stat-badge">
          <span className="stat-number">{totalLessons}</span>
          <span className="stat-label">Total Lessons</span>
        </div>
        <div className="stat-badge">
          <span className="stat-number">{totalHours}</span>
          <span className="stat-label">Total Hours</span>
        </div>
      </div>

      <div className="courses-grid">
        {loading ? (
          <div className="courses-loading-state">Loading your personalized courses...</div>
        ) : courses.length === 0 ? (
          <div className="courses-empty-state">No courses are available for your stream yet. Check back soon!</div>
        ) : (
          courses.map((course) => (
            <div
              key={course.id}
              className="course-card"
              onClick={() => setSelectedCourse(course)}
              style={{ "--card-color": course.color }}
            >
              <div className="course-icon">{course.icon}</div>
              <div className="course-info">
                <h3>{course.title}</h3>
                <div className="course-meta">
                  <span>{course.lessons} lessons</span>
                  <span>•</span>
                  <span>{course.hours} hours</span>
                </div>
              </div>
              <div className="course-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.random() * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Courses;
