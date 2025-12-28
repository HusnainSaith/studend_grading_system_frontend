import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Student, User } from '../types';

const Students: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    studentNumber: '',
    admissionDate: '',
    status: 'active',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentsData, usersData] = await Promise.all([
        apiService.getStudents(),
        apiService.getUsers()
      ]);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await apiService.delete('students', id);
        alert('Student deleted successfully!');
        loadData();
      } catch (error: any) {
        console.error('Error deleting student:', error);
        const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
        alert(`Error deleting student: ${errorMessage}`);
      }
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      userId: student.user?.userId.toString() || '',
      studentNumber: student.studentNumber,
      admissionDate: student.admissionDate ? student.admissionDate.split('T')[0] : '',
      status: student.status,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingStudent(null);
    setFormData({
      userId: '',
      studentNumber: '',
      admissionDate: new Date().toISOString().split('T')[0],
      status: 'active',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        studentNumber: formData.studentNumber,
        admissionDate: formData.admissionDate || new Date().toISOString().split('T')[0],
        status: formData.status
      };

      if (formData.userId) {
        payload.userId = parseInt(formData.userId);
      }
      
      if (editingStudent) {
        await apiService.update('students', editingStudent.studentId, payload);
        alert('Student updated successfully!');
      } else {
        await apiService.create('students', payload);
        alert('Student created successfully!');
      }
      setShowModal(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving student:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving student: ${errorMessage}`);
    }
  };

  // Filter users to show only those with role 'student' and not already assigned key
  const availableUsers = users.filter(user => 
    user.role === 'student' && 
    (!students.find(s => s.user?.userId === user.userId) || (editingStudent && editingStudent.user?.userId === user.userId))
  );

  if (loading) {
    return <div className="loading">Loading Students...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Students</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Student
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Student Number</th>
              <th>Admission Date</th>
              <th>Status</th>
              <th>User</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  <h3>No students found</h3>
                  <p>Click "Add Student" to create your first student record</p>
                </td>
              </tr>
            ) : (
              students.map(student => (
                <tr key={student.studentId}>
                  <td>{student.studentId}</td>
                  <td>{student.studentNumber}</td>
                  <td>{new Date(student.admissionDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${student.status === 'active' ? 'success' : 'danger'}`}>
                      {student.status}
                    </span>
                  </td>
                  <td>
                    {student.user ? `${student.user.firstName} ${student.user.lastName}` : 'N/A'}
                  </td>
                  <td>
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleEdit(student)}
                      style={{ marginRight: '8px' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(student.studentId)}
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
              <h2>{editingStudent ? 'Edit Student' : 'Add Student'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Link User Account</label>
                  <select
                    className="form-control"
                    value={formData.userId}
                    onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                  >
                    <option value="">Select User (Optional)</option>
                    {availableUsers.map(user => (
                      <option key={user.userId} value={user.userId}>
                        {user.firstName} {user.lastName} ({user.email})
                      </option>
                    ))}
                  </select>
                  <small className="form-text text-muted">
                    Only unassigned users with 'student' role are shown.
                  </small>
                </div>

                <div className="form-group">
                  <label>Student Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.studentNumber}
                    onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Admission Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.admissionDate}
                    onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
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
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="graduated">Graduated</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStudent ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
