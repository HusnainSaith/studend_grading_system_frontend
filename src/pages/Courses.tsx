import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Course } from '../types';

const Courses: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    courseCode: '',
    courseName: '',
    credits: 3,
    department: '',
    isActive: true,
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const data = await apiService.getCourses();
      setCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await apiService.delete('courses', id);
        alert('Course deleted successfully!');
        loadCourses();
      } catch (error: any) {
        console.error('Error deleting course:', error);
        const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
        alert(`Error deleting course: ${errorMessage}`);
      }
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      courseCode: course.courseCode,
      courseName: course.courseName,
      credits: course.credits,
      department: course.department || '',
      isActive: course.isActive,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingCourse(null);
    setFormData({
      courseCode: '',
      courseName: '',
      credits: 3,
      department: '',
      isActive: true,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await apiService.update('courses', editingCourse.courseId, formData);
        alert('Course updated successfully!');
      } else {
        await apiService.create('courses', formData);
        alert('Course created successfully!');
      }
      setShowModal(false);
      loadCourses();
    } catch (error: any) {
      console.error('Error saving course:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving course: ${errorMessage}`);
    }
  };

  if (loading) {
    return <div className="loading">Loading Courses...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Courses</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Course
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Credits</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-state">
                  <h3>No courses found</h3>
                  <p>Click "Add Course" to create your first course</p>
                </td>
              </tr>
            ) : (
              courses.map(course => (
                <tr key={course.courseId}>
                  <td>{course.courseId}</td>
                  <td><strong>{course.courseCode}</strong></td>
                  <td>{course.courseName}</td>
                  <td>{course.credits}</td>
                  <td>{course.department || 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${course.isActive ? 'success' : 'danger'}`}>
                      {course.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleEdit(course)}
                      style={{ marginRight: '8px' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(course.courseId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingCourse ? 'Edit Course' : 'Add Course'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Course Code</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.courseCode}
                    onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                    required
                    placeholder="e.g., CS101"
                  />
                </div>
                <div className="form-group">
                  <label>Course Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.courseName}
                    onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                    required
                    placeholder="e.g., Introduction to Computer Science"
                  />
                </div>
                <div className="form-group">
                  <label>Credits</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                    required
                    min="1"
                    max="6"
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., Computer Science"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      style={{ marginRight: '8px' }}
                    />
                    Active
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCourse ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
