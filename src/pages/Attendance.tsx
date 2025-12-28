import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Attendance, Student, CourseSection } from '../types';

const AttendancePage: React.FC = () => {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sections, setSections] = useState<CourseSection[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<Attendance | null>(null);
  
  const [formData, setFormData] = useState({
    studentId: '',
    sectionId: '',
    date: '',
    status: 'present',
    remarks: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [attendanceData, studentsData, sectionsData] = await Promise.all([
        apiService.getAttendance(),
        apiService.getStudents(),
        apiService.getSections()
      ]);
      setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setSections(Array.isArray(sectionsData) ? sectionsData : []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await apiService.delete('attendance', id);
        loadData();
      } catch (error) {
        console.error('Error deleting attendance:', error);
      }
    }
  };

  const handleEdit = (record: Attendance) => {
    setEditingAttendance(record);
    setFormData({
      studentId: record.student?.studentId.toString() || '',
      sectionId: record.section?.sectionId.toString() || '',
      date: record.attendanceDate.split('T')[0],
      status: record.status,
      remarks: record.notes || '',
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingAttendance(null);
    setFormData({
      studentId: '',
      sectionId: '',
      date: new Date().toISOString().split('T')[0],
      status: 'present',
      remarks: '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        studentId: parseInt(formData.studentId),
        sectionId: parseInt(formData.sectionId),
        attendanceDate: formData.date,
        status: formData.status,
        notes: formData.remarks,
      };

      if (editingAttendance) {
        // Remove ID fields for strict updates if needed, though they are ignored if not in DTO
        // UpdateAttendanceDto only allows status, notes, recordedBy
        // So we should construct a clean update payload
        const updatePayload = {
            status: formData.status,
            notes: formData.remarks
        };
        await apiService.update('attendance', editingAttendance.attendanceId, updatePayload);
        alert('Attendance updated successfully!');
      } else {
        await apiService.create('attendance', payload);
        alert('Attendance created successfully!');
      }
      setShowModal(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving attendance:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving attendance: ${errorMessage}`);
    }
  };

  if (loading) {
    return <div className="loading">Loading Attendance...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Attendance
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Course Section</th>
              <th>Date</th>
              <th>Status</th>
              <th>Remarks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-state">
                  <h3>No attendance records found</h3>
                  <p>Click "Add Attendance" to create your first attendance record</p>
                </td>
              </tr>
            ) : (
              attendance.map(record => (
                <tr key={record.attendanceId}>
                  <td>{record.attendanceId}</td>
                  <td>
                    {record.student?.user 
                      ? `${record.student.user.firstName} ${record.student.user.lastName}` 
                      : record.student?.studentNumber || 'N/A'}
                  </td>
                  <td>
                    {record.section 
                      ? `${record.section.sectionName} (${record.section.course?.courseCode || 'No Course'})` 
                      : 'N/A'}
                  </td>
                  <td>{new Date(record.attendanceDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${
                      record.status === 'present' ? 'success' : 
                      record.status === 'late' ? 'warning' : 'danger'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {record.notes || 'No notes'}
                  </td>
                  <td>
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleEdit(record)}
                      style={{ marginRight: '8px' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(record.attendanceId)}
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
              <h2>{editingAttendance ? 'Edit Attendance' : 'Add Attendance'}</h2>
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
                    disabled={!!editingAttendance}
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
                  <label>Course Section</label>
                  <select
                    className="form-control"
                    value={formData.sectionId}
                    onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                    required
                    disabled={!!editingAttendance}
                  >
                    <option value="">Select Section</option>
                    {sections.map(section => (
                      <option key={section.sectionId} value={section.sectionId}>
                        {section.sectionName} - {section.course?.courseCode}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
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
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                    <option value="excused">Excused</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Remarks</label>
                  <textarea
                    className="form-control"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    rows={3}
                    placeholder="Optional remarks"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingAttendance ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
