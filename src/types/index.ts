export interface User {
  userId: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'teacher' | 'student';
  isActive: boolean;
}

export interface Student {
  studentId: number;
  studentNumber: string;
  admissionDate: string;
  status: string;
  user?: User;
}

export interface Teacher {
  teacherId: number;
  employeeId: string;
  department?: string;
  hireDate: string;
  status: string;
  user?: User;
}

export interface Course {
  courseId: number;
  courseCode: string;
  courseName: string;
  credits: number;
  department?: string;
  isActive: boolean;
}

export interface AcademicTerm {
  termId: number;
  termName: string;
}

export interface CourseSection {
  sectionId: number;
  sectionName: string;
  courseId: number;
  course?: Course;
  teacherId: number;
  teacher?: Teacher;
  startDate: string;
  endDate: string;
  term?: AcademicTerm;
}

export interface Enrollment {
  enrollmentId: number;
  enrollmentDate: string;
  status: string;
  studentId: number;
  sectionId: number;
  student?: Student;
  section?: CourseSection;
  course?: Course; // Optional, might be derived from section
}

export interface AssessmentType {
  typeId: number;
  typeName: string;
  defaultWeight: number;
}

export interface Assessment {
  assessmentId: number;
  typeId: number;
  sectionId: number;
  title: string;
  description?: string;
  maxPoints: number;
  weightPercentage: number;
  dueDate?: string;
  isPublished: boolean;
  type?: AssessmentType;
  section?: CourseSection;
  course?: Course; // Optional, derived
}

export interface Grade {
  gradeId: number;
  studentId: number;
  assessmentId: number;
  pointsEarned: number;
  percentageScore: number;
  letterGrade?: string;
  feedback?: string;
  gradedDate?: string;
  student?: Student;
  assessment?: Assessment;
}

export interface Attendance {
  attendanceId: number;
  attendanceDate: string;
  status: string;
  notes?: string;
  student?: Student;
  section?: CourseSection; // Changed from course to section to match backend
}