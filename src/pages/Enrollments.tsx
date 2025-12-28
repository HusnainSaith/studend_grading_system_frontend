import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Enrollment, Student, CourseSection, Course } from '../types';

const Enrollments: React.FC = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState<Enrollment | null>(null);
  
  const [formData, setFormData] = useState({
    studentId: '',
    sectionId: '',
    courseId: '',
    enrollmentDate: '',
    status: 'enrolled',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [enrollmentsData, studentsData, sectionsData, coursesData] = await Promise.all([
        apiService.getEnrollments(),
        apiService.getStudents(),
        apiService.getSections(),
        apiService.getCourses()
      ]);
      
      setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : []);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setSections(Array.isArray(sectionsData) ? sectionsData : []);
      setCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this enrollment?')) {
      try {
        await apiService.delete('enrollments', id);
        alert('Enrollment deleted successfully!');
        loadData();
      } catch (error) {
        console.error('Error deleting enrollment:', error);
      }
    }
  };

  const handleEdit = (enrollment: Enrollment) => {
    setEditingEnrollment(enrollment);
    
    // Find courseId from the section
    const courseId = enrollment.section?.course?.courseId?.toString() || '';
    
    setFormData({
      studentId: enrollment.studentId?.toString() || '',
      sectionId: enrollment.sectionId?.toString() || '',
      courseId: courseId,
      enrollmentDate: enrollment.enrollmentDate ? enrollment.enrollmentDate.split('T')[0] : '',
      status: enrollment.status,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingEnrollment(null);
    setFormData({
      studentId: '',
      sectionId: '',
      courseId: '',
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'enrolled',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.studentId || !formData.sectionId || !formData.courseId) {
        alert('Please select student, course, and section');
        return;
      }
      
      const payload: any = {
        studentId: parseInt(formData.studentId),
        sectionId: parseInt(formData.sectionId),
        courseId: parseInt(formData.courseId),
        enrollmentDate: formData.enrollmentDate || new Date().toISOString().split('T')[0],
        status: formData.status
      };

      if (editingEnrollment) {
        // For update, usually we don't change course/section foundationally but allowing it if backend supports
        await apiService.update('enrollments', editingEnrollment.enrollmentId, payload);
        alert('Enrollment updated successfully!');
      } else {
        await apiService.create('enrollments', payload);
        alert('Enrollment created successfully!');
      }
      setShowModal(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving enrollment:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving enrollment: ${errorMessage}`);
    }
  };

  // Filter sections based on selected course
  const availableSections = formData.courseId 
    ? sections.filter(s => s.courseId === parseInt(formData.courseId))
    : [];

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({
      ...formData,
      courseId: e.target.value,
      sectionId: '', // Reset section when course changes
    });
  };

  if (loading) {
    return <div className="loading">Loading Enrollments...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Enrollments</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Enrollment
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Course</th>
              <th>Section</th>
              <th>Enrollment Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-state">
                  <h3>No enrollments found</h3>
                  <p>Click "Add Enrollment" to create your first enrollment</p>
                </td>
              </tr>
            ) : (
              enrollments.map(enrollment => (
                <tr key={enrollment.enrollmentId}>
                  <td>{enrollment.enrollmentId}</td>
                  <td>
                    {enrollment.student?.user 
                      ? `${enrollment.student.user.firstName} ${enrollment.student.user.lastName}` 
                      : enrollment.student?.studentNumber || 'N/A'}
                  </td>
                  <td>
                    {enrollment.section?.course?.courseCode || 'N/A'}
                  </td>
                  <td>
                    {enrollment.section?.sectionName || 'N/A'}
                  </td>
                  <td>{new Date(enrollment.enrollmentDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${
                      enrollment.status === 'enrolled' ? 'success' : 
                      enrollment.status === 'completed' ? 'info' : 'danger'
                    }`}>
                      {enrollment.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleEdit(enrollment)}
                      style={{ marginRight: '8px' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(enrollment.enrollmentId)}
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
              <h2>{editingEnrollment ? 'Edit Enrollment' : 'Add Enrollment'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Student</label>
                  <select
                    className="form-control"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    required
                    disabled={!!editingEnrollment}
                  >
                    <option value="">Select Student</option>
                    {students.map(student => (
                        <option key={student.studentId} value={student.studentId}>
                            {student.user ? `${student.user.firstName} ${student.user.lastName} (${student.studentNumber})` : student.studentNumber}
                        </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Course</label>
                  <select
                    className="form-control"
                    value={formData.courseId}
                    onChange={handleCourseChange}
                    required
                    disabled={!!editingEnrollment}
                  >
                    <option value="">Select Course</option>
                    {courses.map(course => (
                        <option key={course.courseId} value={course.courseId}>
                            {course.courseCode} - {course.courseName}
                        </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Section</label>
                  <select
                    className="form-control"
                    value={formData.sectionId}
                    onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                    required
                    disabled={!formData.courseId || !!editingEnrollment}
                  >
                    <option value="">
                      {formData.courseId ? 'Select Section' : 'Select Course First'}
                    </option>
                    {availableSections.map(section => (
                        <option key={section.sectionId} value={section.sectionId}>
                            {section.sectionName} ({section.term?.termName || 'No Term'})
                        </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Enrollment Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.enrollmentDate}
                    onChange={(e) => setFormData({ ...formData, enrollmentDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    required
                  >
                    <option value="enrolled">Enrolled</option>
                    <option value="completed">Completed</option>
                    <option value="dropped">Dropped</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEnrollment ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Enrollments;
