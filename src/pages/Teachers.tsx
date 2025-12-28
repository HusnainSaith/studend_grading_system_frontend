import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Teacher, User } from '../types';

const Teachers: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    employeeId: '',
    department: '',
    hireDate: '',
    status: 'active',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [teachersData, usersData] = await Promise.all([
        apiService.getTeachers(),
        apiService.getUsers()
      ]);
      setTeachers(Array.isArray(teachersData) ? teachersData : []);
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await apiService.delete('teachers', id);
        alert('Teacher deleted successfully!');
        loadData();
      } catch (error: any) {
        console.error('Error deleting teacher:', error);
        const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
        alert(`Error deleting teacher: ${errorMessage}`);
      }
    }
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      userId: teacher.user?.userId.toString() || '',
      employeeId: teacher.employeeId,
      department: teacher.department || '',
      hireDate: teacher.hireDate ? teacher.hireDate.split('T')[0] : '',
      status: teacher.status,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingTeacher(null);
    setFormData({
      userId: '',
      employeeId: '',
      department: '',
      hireDate: new Date().toISOString().split('T')[0],
      status: 'active',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        employeeId: formData.employeeId,
        department: formData.department,
        hireDate: formData.hireDate || new Date().toISOString().split('T')[0],
        status: formData.status
      };

      if (formData.userId) {
        payload.userId = parseInt(formData.userId);
      }
      
      if (editingTeacher) {
        await apiService.update('teachers', editingTeacher.teacherId, payload);
        alert('Teacher updated successfully!');
      } else {
        await apiService.create('teachers', payload);
        alert('Teacher created successfully!');
      }
      setShowModal(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving teacher:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving teacher: ${errorMessage}`);
    }
  };

  // Filter users to show only those with role 'teacher' and not already assigned
  const availableUsers = users.filter(user => 
    user.role === 'teacher' && 
    (!teachers.find(t => t.user?.userId === user.userId) || (editingTeacher && editingTeacher.user?.userId === user.userId))
  );

  if (loading) {
    return <div className="loading">Loading Teachers...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Teachers</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Teacher
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee ID</th>
              <th>Department</th>
              <th>Hire Date</th>
              <th>Status</th>
              <th>User</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-state">
                  <h3>No teachers found</h3>
                  <p>Click "Add Teacher" to create your first teacher record</p>
                </td>
              </tr>
            ) : (
              teachers.map(teacher => (
                <tr key={teacher.teacherId}>
                  <td>{teacher.teacherId}</td>
                  <td>{teacher.employeeId}</td>
                  <td>{teacher.department || 'N/A'}</td>
                  <td>{new Date(teacher.hireDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${teacher.status === 'active' ? 'success' : 'danger'}`}>
                      {teacher.status}
                    </span>
                  </td>
                  <td>
                    {teacher.user ? `${teacher.user.firstName} ${teacher.user.lastName}` : 'N/A'}
                  </td>
                  <td>
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleEdit(teacher)}
                      style={{ marginRight: '8px' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(teacher.teacherId)}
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
              <h2>{editingTeacher ? 'Edit Teacher' : 'Add Teacher'}</h2>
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
                    Only unassigned users with 'teacher' role are shown.
                  </small>
                </div>

                <div className="form-group">
                  <label>Employee ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Hire Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.hireDate}
                    onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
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
                    <option value="on_leave">On Leave</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTeacher ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teachers;
