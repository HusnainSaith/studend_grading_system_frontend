import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

interface StudentResult {
  studentId: number;
  studentNumber: string;
  studentName: string;
  sectionId: number;
  sectionName: string;
  courseCode: string;
  courseName: string;
  assessments: AssessmentGrade[];
  totalPoints: number;
  maxPoints: number;
  percentageScore: number;
  letterGrade: string;
  gpa: number;
  term: string;
}

interface AssessmentGrade {
  assessmentId: number;
  title: string;
  type: string;
  maxPoints: number;
  pointsEarned: number;
  weightPercentage: number;
  weightedScore: number;
  percentage: number;
  dueDate: Date;
  gradedDate: Date;
}

interface StudentTranscript {
  studentId: number;
  studentNumber: string;
  studentName: string;
  email: string;
  enrollmentDate: Date;
  courses: CourseResult[];
  overallGPA: number;
  totalCredits: number;
}

interface CourseResult {
  courseCode: string;
  courseName: string;
  credits: number;
  term: string;
  finalGrade: string;
  gpa: number;
  instructor: string;
}

const Results: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedSection, setSelectedSection] = useState<number | null>(null);
  const [result, setResult] = useState<StudentResult | null>(null);
  const [transcript, setTranscript] = useState<StudentTranscript | null>(null);
  const [sectionResults, setSectionResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'result' | 'transcript' | 'section'>('result');

  useEffect(() => {
    loadStudents();
    loadSections();
  }, []);

  const loadStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/students`);
      setStudents(response.data);
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const loadSections = async () => {
    try {
      const response = await axios.get(`${API_URL}/courses/sections`);
      setSections(response.data);
    } catch (error) {
      console.error('Error loading sections:', error);
    }
  };

  const loadStudentResult = async () => {
    if (!selectedStudent || !selectedSection) {
      alert('Please select both student and section');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/results/student/${selectedStudent}/section/${selectedSection}`
      );
      setResult(response.data);
      setTranscript(null);
      setSectionResults([]);
    } catch (error) {
      console.error('Error loading result:', error);
      alert('Error loading result');
    } finally {
      setLoading(false);
    }
  };

  const loadStudentTranscript = async () => {
    if (!selectedStudent) {
      alert('Please select a student');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/results/student/${selectedStudent}/transcript`
      );
      setTranscript(response.data);
      setResult(null);
      setSectionResults([]);
    } catch (error) {
      console.error('Error loading transcript:', error);
      alert('Error loading transcript');
    } finally {
      setLoading(false);
    }
  };

  const loadSectionResults = async () => {
    if (!selectedSection) {
      alert('Please select a section');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/results/section/${selectedSection}`
      );
      setSectionResults(response.data);
      setResult(null);
      setTranscript(null);
    } catch (error) {
      console.error('Error loading section results:', error);
      alert('Error loading section results');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (viewMode === 'result') {
      loadStudentResult();
    } else if (viewMode === 'transcript') {
      loadStudentTranscript();
    } else if (viewMode === 'section') {
      loadSectionResults();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Results & Reports</h1>
      </div>

      <div className="form-section">
        <h3>Generate Report</h3>
        
        <div className="form-group">
          <label>Report Type:</label>
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as any)}
            className="form-control"
          >
            <option value="result">Student Result (Single Course)</option>
            <option value="transcript">Student Transcript (All Courses)</option>
            <option value="section">Section Results (All Students)</option>
          </select>
        </div>

        {(viewMode === 'result' || viewMode === 'transcript') && (
          <div className="form-group">
            <label>Student:</label>
            <select
              value={selectedStudent || ''}
              onChange={(e) => setSelectedStudent(Number(e.target.value))}
              className="form-control"
            >
              <option value="">Select Student</option>
              {students.map((student) => (
                <option key={student.studentId} value={student.studentId}>
                  {student.studentNumber} - {student.user?.firstName} {student.user?.lastName}
                </option>
              ))}
            </select>
          </div>
        )}

        {(viewMode === 'result' || viewMode === 'section') && (
          <div className="form-group">
            <label>Section:</label>
            <select
              value={selectedSection || ''}
              onChange={(e) => setSelectedSection(Number(e.target.value))}
              className="form-control"
            >
              <option value="">Select Section</option>
              {sections.map((section) => (
                <option key={section.sectionId} value={section.sectionId}>
                  {section.sectionName} - {section.course?.courseCode}
                </option>
              ))}
            </select>
          </div>
        )}

        <button onClick={handleGenerate} className="btn btn-primary" disabled={loading}>
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {result && (
        <div className="result-card">
          <h2>Student Result</h2>
          <div className="result-header">
            <p><strong>Student:</strong> {result.studentName} ({result.studentNumber})</p>
            <p><strong>Course:</strong> {result.courseCode} - {result.courseName}</p>
            <p><strong>Section:</strong> {result.sectionName}</p>
            <p><strong>Term:</strong> {result.term}</p>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Type</th>
                <th>Max Points</th>
                <th>Points Earned</th>
                <th>Percentage</th>
                <th>Weight</th>
                <th>Weighted Score</th>
              </tr>
            </thead>
            <tbody>
              {result.assessments.map((assessment) => (
                <tr key={assessment.assessmentId}>
                  <td>{assessment.title}</td>
                  <td>{assessment.type}</td>
                  <td>{assessment.maxPoints}</td>
                  <td>{assessment.pointsEarned}</td>
                  <td>{assessment.percentage.toFixed(2)}%</td>
                  <td>{assessment.weightPercentage}%</td>
                  <td>{assessment.weightedScore.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="result-summary">
            <h3>Final Grade</h3>
            <p><strong>Total Points:</strong> {result.totalPoints} / {result.maxPoints}</p>
            <p><strong>Final Percentage:</strong> {result.percentageScore.toFixed(2)}%</p>
            <p><strong>Letter Grade:</strong> {result.letterGrade}</p>
            <p><strong>GPA:</strong> {result.gpa.toFixed(2)}</p>
          </div>
        </div>
      )}

      {transcript && (
        <div className="result-card">
          <h2>Student Transcript</h2>
          <div className="result-header">
            <p><strong>Student:</strong> {transcript.studentName} ({transcript.studentNumber})</p>
            <p><strong>Email:</strong> {transcript.email}</p>
            <p><strong>Enrollment Date:</strong> {new Date(transcript.enrollmentDate).toLocaleDateString()}</p>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Course Name</th>
                <th>Credits</th>
                <th>Term</th>
                <th>Instructor</th>
                <th>Grade</th>
                <th>GPA</th>
              </tr>
            </thead>
            <tbody>
              {transcript.courses.map((course, index) => (
                <tr key={index}>
                  <td>{course.courseCode}</td>
                  <td>{course.courseName}</td>
                  <td>{course.credits}</td>
                  <td>{course.term}</td>
                  <td>{course.instructor}</td>
                  <td>{course.finalGrade}</td>
                  <td>{course.gpa.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="result-summary">
            <h3>Academic Summary</h3>
            <p><strong>Total Credits:</strong> {transcript.totalCredits}</p>
            <p><strong>Overall GPA:</strong> {transcript.overallGPA.toFixed(2)}</p>
          </div>
        </div>
      )}

      {sectionResults.length > 0 && (
        <div className="result-card">
          <h2>Section Results</h2>
          <p><strong>Total Students:</strong> {sectionResults.length}</p>

          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student Number</th>
                <th>Student Name</th>
                <th>Percentage</th>
                <th>Letter Grade</th>
                <th>GPA</th>
              </tr>
            </thead>
            <tbody>
              {sectionResults.map((studentResult, index) => (
                <tr key={studentResult.studentId}>
                  <td>{index + 1}</td>
                  <td>{studentResult.studentNumber}</td>
                  <td>{studentResult.studentName}</td>
                  <td>{studentResult.percentageScore.toFixed(2)}%</td>
                  <td>{studentResult.letterGrade}</td>
                  <td>{studentResult.gpa.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Results;
