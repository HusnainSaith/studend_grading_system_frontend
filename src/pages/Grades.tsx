import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Grade, Student, Assessment } from '../types';

const Grades: React.FC = () => {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  
  const [formData, setFormData] = useState({
    studentId: '',
    assessmentId: '',
    pointsEarned: 0,
    feedback: '',
    gradedDate: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [gradesData, studentsData, assessmentsData] = await Promise.all([
        apiService.getGrades(),
        apiService.getStudents(),
        apiService.getAssessments()
      ]);
      setGrades(Array.isArray(gradesData) ? gradesData : []);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setAssessments(Array.isArray(assessmentsData) ? assessmentsData : []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this grade?')) {
      try {
        await apiService.delete('grades', id);
        loadData();
      } catch (error) {
        console.error('Error deleting grade:', error);
      }
    }
  };

  const handleEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setFormData({
      studentId: grade.studentId.toString(),
      assessmentId: grade.assessmentId.toString(),
      pointsEarned: grade.pointsEarned,
      feedback: grade.feedback || '',
      gradedDate: grade.gradedDate ? grade.gradedDate.split('T')[0] : new Date().toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingGrade(null);
    setFormData({
      studentId: '',
      assessmentId: '',
      pointsEarned: 0,
      feedback: '',
      gradedDate: new Date().toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.studentId || !formData.assessmentId) {
        alert('Please select both student and assessment');
        return;
      }
      
      // Find assessment to get maxPoints for percentage calculation
      const assessment = assessments.find(a => a.assessmentId === parseInt(formData.assessmentId));
      const maxPoints = assessment ? assessment.maxPoints : 100;
      const percentageScore = (formData.pointsEarned / maxPoints) * 100;

      const payload = {
        ...formData,
        studentId: parseInt(formData.studentId),
        assessmentId: parseInt(formData.assessmentId),
        pointsEarned: Number(formData.pointsEarned),
        percentageScore: parseFloat(percentageScore.toFixed(2)),
        gradedDate: formData.gradedDate || new Date().toISOString().split('T')[0]
      };

      if (editingGrade) {
        await apiService.update('grades', editingGrade.gradeId, payload);
        alert('Grade updated successfully!');
      } else {
        await apiService.create('grades', payload);
        alert('Grade created successfully!');
      }
      setShowModal(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving grade:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving grade: ${errorMessage}`);
    }
  };

  const getGradeColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return 'success';
    if (percentage >= 80) return 'info';
    if (percentage >= 70) return 'warning';
    return 'danger';
  };

  if (loading) {
    return <div className="loading">Loading Grades...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Grades</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Grade
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Assessment</th>
              <th>Points Earned</th>
              <th>Percentage</th>
              <th>Graded Date</th>
              <th>Feedback</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {grades.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-state">
                  <h3>No grades found</h3>
                  <p>Click "Add Grade" to create your first grade entry</p>
                </td>
              </tr>
            ) : (
              grades.map(grade => {
                const maxPoints = grade.assessment?.maxPoints || 100;
                const percentage = grade.percentageScore || ((grade.pointsEarned / maxPoints) * 100);
                return (
                  <tr key={grade.gradeId}>
                    <td>{grade.gradeId}</td>
                    <td>
                      {grade.student?.user 
                        ? `${grade.student.user.firstName} ${grade.student.user.lastName}` 
                        : grade.student?.studentNumber || 'N/A'}
                    </td>
                    <td>
                      {grade.assessment 
                        ? `${grade.assessment.title}` 
                        : 'N/A'}
                    </td>
                    <td><strong>{grade.pointsEarned} / {maxPoints}</strong></td>
                    <td>
                      <span className={`badge badge-${getGradeColor(grade.pointsEarned, maxPoints)}`}>
                        {typeof percentage === 'number' ? percentage.toFixed(1) : percentage}%
                      </span>
                    </td>
                    <td>{grade.gradedDate ? new Date(grade.gradedDate).toLocaleDateString() : 'N/A'}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {grade.feedback || 'No feedback'}
                    </td>
                    <td>
                      <button 
                        className="btn btn-warning"
                        onClick={() => handleEdit(grade)}
                        style={{ marginRight: '8px' }}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleDelete(grade.gradeId)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingGrade ? 'Edit Grade' : 'Add Grade'}</h2>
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
                    disabled={!!editingGrade}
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
                  <label>Assessment</label>
                  <select
                    className="form-control"
                    value={formData.assessmentId}
                    onChange={(e) => setFormData({ ...formData, assessmentId: e.target.value })}
                    required
                    disabled={!!editingGrade}
                  >
                    <option value="">Select Assessment</option>
                    {assessments.map(assessment => (
                        <option key={assessment.assessmentId} value={assessment.assessmentId}>
                            {assessment.title} - {assessment.section?.sectionName}
                        </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Points Earned</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.pointsEarned}
                    onChange={(e) => setFormData({ ...formData, pointsEarned: parseFloat(e.target.value) })}
                    required
                    min="0"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label>Graded Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.gradedDate}
                    onChange={(e) => setFormData({ ...formData, gradedDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Feedback</label>
                  <textarea
                    className="form-control"
                    value={formData.feedback}
                    onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                    rows={4}
                    placeholder="Optional feedback for the student"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingGrade ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Grades;
