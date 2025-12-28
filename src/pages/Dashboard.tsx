import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    totalAssessments: 0,
    totalGrades: 0,
    totalAttendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [users, students, teachers, courses, enrollments, assessments, grades, attendance] = await Promise.all([
        apiService.getUsers(),
        apiService.getStudents(),
        apiService.getTeachers(),
        apiService.getCourses(),
        apiService.getEnrollments(),
        apiService.getAssessments(),
        apiService.getGrades(),
        apiService.getAttendance(),
      ]);

      setStats({
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalStudents: Array.isArray(students) ? students.length : 0,
        totalTeachers: Array.isArray(teachers) ? teachers.length : 0,
        totalCourses: Array.isArray(courses) ? courses.length : 0,
        totalEnrollments: Array.isArray(enrollments) ? enrollments.length : 0,
        totalAssessments: Array.isArray(assessments) ? assessments.length : 0,
        totalGrades: Array.isArray(grades) ? grades.length : 0,
        totalAttendance: Array.isArray(attendance) ? attendance.length : 0,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading Dashboard...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.totalUsers}</h3>
          <p>Total Users</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalStudents}</h3>
          <p>Students</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalTeachers}</h3>
          <p>Teachers</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalCourses}</h3>
          <p>Courses</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.totalEnrollments}</h3>
          <p>Enrollments</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalAssessments}</h3>
          <p>Assessments</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalGrades}</h3>
          <p>Grades</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalAttendance}</h3>
          <p>Attendance Records</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;