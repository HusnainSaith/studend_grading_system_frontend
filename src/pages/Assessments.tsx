import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Assessment, AssessmentType, CourseSection, Course } from '../types';

const Assessments: React.FC = () => {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [types, setTypes] = useState<AssessmentType[]>([]);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState<Assessment | null>(null);
  
  const [formData, setFormData] = useState({
    courseId: '',
    typeId: '',
    sectionId: '',
    title: '',
    description: '',
    maxPoints: 100,
    weightPercentage: 10,
    dueDate: '',
    isPublished: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assessmentsData, typesData, sectionsData, coursesData] = await Promise.all([
        apiService.getAssessments(),
        apiService.getAssessmentTypes(),
        apiService.getSections(),
        apiService.getCourses()
      ]);
      setAssessments(Array.isArray(assessmentsData) ? assessmentsData : []);
      setTypes(Array.isArray(typesData) ? typesData : []);
      setSections(Array.isArray(sectionsData) ? sectionsData : []);
      setCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (error) {
      console.error('Error loading assessments data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this assessment?')) {
      try {
        await apiService.delete('assessments', id);
        loadData();
      } catch (error) {
        console.error('Error deleting assessment:', error);
      }
    }
  };

  const handleEdit = (assessment: Assessment) => {
    setEditingAssessment(assessment);
    const relatedSection = sections.find(s => s.sectionId === assessment.sectionId);
    setFormData({
      courseId: relatedSection ? relatedSection.courseId.toString() : '',
      typeId: assessment.typeId.toString(),
      sectionId: assessment.sectionId.toString(),
      title: assessment.title,
      description: assessment.description || '',
      maxPoints: assessment.maxPoints,
      weightPercentage: assessment.weightPercentage,
      dueDate: assessment.dueDate ? assessment.dueDate.split('T')[0] : '',
      isPublished: assessment.isPublished,
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingAssessment(null);
    setFormData({
      courseId: '',
      typeId: '',
      sectionId: '',
      title: '',
      description: '',
      maxPoints: 100,
      weightPercentage: 10,
      dueDate: '',
      isPublished: false,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.sectionId || !formData.typeId) {
        alert('Please select both section and assessment type');
        return;
      }
      
      // Common fields
      // Common fields - Exclude courseId from payload
      const { courseId, ...restFormData } = formData;
      const basePayload = {
        ...restFormData,
        typeId: parseInt(formData.typeId),
        sectionId: parseInt(formData.sectionId),
        maxPoints: Number(formData.maxPoints),
        weightPercentage: Number(formData.weightPercentage)
      };

      if (editingAssessment) {
        // Strict Update Payload: NO createdDate
        const { createdDate, ...updatePayload } = basePayload as any; 
        // Ensure createdDate is gone, even if it wasn't there
        delete (updatePayload as any).createdDate;

        await apiService.update('assessments', editingAssessment.assessmentId, updatePayload);
        alert('Assessment updated successfully!');
      } else {
        // Create Payload: MUST have createdDate
        const createPayload = {
          ...basePayload,
          createdDate: new Date().toISOString().split('T')[0]
        };
        await apiService.create('assessments', createPayload);
        alert('Assessment created successfully!');
      }
      setShowModal(false);
      loadData();
    } catch (error: any) {
      console.error('Error saving assessment:', error);
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      alert(`Error saving assessment: ${errorMessage}`);
    }
  };


  if (loading) {
    return <div className="loading">Loading Assessments...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Assessments</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Assessment
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Title</th>
              <th>Course Section</th>
              <th>Max Points</th>
              <th>Weight (%)</th>
              <th>Due Date</th>
              <th>Published</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assessments.length === 0 ? (
              <tr>
                <td colSpan={9} className="empty-state">
                  <h3>No assessments found</h3>
                  <p>Click "Add Assessment" to create your first assessment</p>
                </td>
              </tr>
            ) : (
              assessments.map(assessment => (
                <tr key={assessment.assessmentId}>
                  <td>{assessment.assessmentId}</td>
                  <td>
                    <span className="badge badge-info">
                      {assessment.type?.typeName || 'Unknown'}
                    </span>
                  </td>
                  <td><strong>{assessment.title}</strong></td>
                  <td>
                    {assessment.section 
                      ? `${assessment.section.sectionName} (${assessment.section.course?.courseCode})` 
                      : 'N/A'}
                  </td>
                  <td>{assessment.maxPoints}</td>
                  <td>{assessment.weightPercentage}%</td>
                  <td>{assessment.dueDate ? new Date(assessment.dueDate).toLocaleDateString() : 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${assessment.isPublished ? 'success' : 'warning'}`}>
                        {assessment.isPublished ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-warning"
                      onClick={() => handleEdit(assessment)}
                      style={{ marginRight: '8px' }}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDelete(assessment.assessmentId)}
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
              <h2>{editingAssessment ? 'Edit Assessment' : 'Add Assessment'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Course</label>
                  <select
                    className="form-control"
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value, sectionId: '' })}
                    required
                    disabled={!!editingAssessment}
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
                  <label>Course Section</label>
                  <select
                    className="form-control"
                    value={formData.sectionId}
                    onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                    required
                    disabled={!formData.courseId || !!editingAssessment}
                  >
                    <option value="">{formData.courseId ? 'Select Section' : 'Select Course First'}</option>
                    {sections
                      .filter(s => s.courseId.toString() === formData.courseId)
                      .map(section => (
                        <option key={section.sectionId} value={section.sectionId}>
                            {section.sectionName}
                        </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Assessment Type</label>
                  <select
                    className="form-control"
                    value={formData.typeId}
                    onChange={(e) => setFormData({ ...formData, typeId: e.target.value })}
                    required
                  >
                    <option value="">Select Type</option>
                    {types.map(type => (
                        <option key={type.typeId} value={type.typeId}>
                            {type.typeName}
                        </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    placeholder="e.g., Midterm Exam"
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    className="form-control"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Optional description"
                  />
                </div>
                <div className="form-group">
                  <label>Max Points</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.maxPoints}
                    onChange={(e) => setFormData({ ...formData, maxPoints: parseInt(e.target.value) })}
                    required
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label>Weight (%)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.weightPercentage}
                    onChange={(e) => setFormData({ ...formData, weightPercentage: parseInt(e.target.value) })}
                    required
                    min="1"
                    max="100"
                  />
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.isPublished}
                      onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                      style={{ marginRight: '8px' }}
                    />
                    Published
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-danger" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingAssessment ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assessments;
