import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export class ApiService {
  async getAll(resource: string) {
    return api.get(`/${resource}`);
  }

  async getById(resource: string, id: number) {
    return api.get(`/${resource}/${id}`);
  }

  async create(resource: string, data: any) {
    return api.post(`/${resource}`, data);
  }

  async update(resource: string, id: number, data: any) {
    return api.patch(`/${resource}/${id}`, data);
  }

  async delete(resource: string, id: number) {
    return api.delete(`/${resource}/${id}`);
  }

  async getUsers() { 
    try {
      return await this.getAll('users');
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  }
  
  async getStudents() { 
    try {
      return await this.getAll('students');
    } catch (error) {
      console.error('Error fetching students:', error);
      return [];
    }
  }
  
  async getTeachers() { 
    try {
      return await this.getAll('teachers');
    } catch (error) {
      console.error('Error fetching teachers:', error);
      return [];
    }
  }
  
  async getCourses() { 
    try {
      return await this.getAll('courses');
    } catch (error) {
      console.error('Error fetching courses:', error);
      return [];
    }
  }
  
  async getEnrollments() { 
    try {
      return await this.getAll('enrollments');
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      return [];
    }
  }
  
  async getAssessments() { 
    try {
      return await this.getAll('assessments');
    } catch (error) {
      console.error('Error fetching assessments:', error);
      return [];
    }
  }
  
  async getGrades() { 
    try {
      return await this.getAll('grades');
    } catch (error) {
      console.error('Error fetching grades:', error);
      return [];
    }
  }
  
  async getAttendance() { 
    try {
      return await this.getAll('attendance');
    } catch (error) {
      console.error('Error fetching attendance:', error);
      return [];
    }
  }
  
  // Search methods
  async searchStudentByNumber(studentNumber: string) {
    try {
      return await this.getAll(`students/number/${studentNumber}`);
    } catch (error) {
      console.error('Error searching student:', error);
      return null;
    }
  }
  
  async searchTeacherByEmployee(employeeId: string) {
    try {
      return await this.getAll(`teachers/employee/${employeeId}`);
    } catch (error) {
      console.error('Error searching teacher:', error);
      return null;
    }
  }
  
  async searchCourseByCode(courseCode: string) {
    try {
      return await this.getAll(`courses/code/${courseCode}`);
    } catch (error) {
      console.error('Error searching course:', error);
      return null;
    }
  }
  
  async getEnrollmentsByStudent(studentId: number) {
    try {
      return await this.getAll(`enrollments/student/${studentId}`);
    } catch (error) {
      console.error('Error fetching student enrollments:', error);
      return [];
    }
  }

  async getEnrollmentsBySection(sectionId: number) {
    try {
      return await this.getAll(`enrollments/section/${sectionId}`);
    } catch (error) {
      console.error('Error fetching section enrollments:', error);
      return [];
    }
  }
  
  async getGradesByStudent(studentId: number) {
    try {
      return await this.getAll(`grades/student/${studentId}`);
    } catch (error) {
      console.error('Error fetching student grades:', error);
      return [];
    }
  }

  async getGradesByAssessment(assessmentId: number) {
    try {
      return await this.getAll(`grades/assessment/${assessmentId}`);
    } catch (error) {
      console.error('Error fetching assessment grades:', error);
      return [];
    }
  }

  async getGradeByStudentAndAssessment(studentId: number, assessmentId: number) {
    try {
      return await this.getAll(`grades/student/${studentId}/assessment/${assessmentId}`);
    } catch (error) {
      console.error('Error fetching specific grade:', error);
      return null;
    }
  }
  
  async getAttendanceByStudent(studentId: number) {
    try {
      return await this.getAll(`attendance/student/${studentId}`);
    } catch (error) {
      console.error('Error fetching student attendance:', error);
      return [];
    }
  }

  async getAttendanceBySection(sectionId: number) {
    try {
      return await this.getAll(`attendance/section/${sectionId}`);
    } catch (error) {
      console.error('Error fetching section attendance:', error);
      return [];
    }
  }

  async getAttendanceByDate(date: string) {
    try {
      return await this.getAll(`attendance/date/${date}`);
    } catch (error) {
      console.error('Error fetching attendance by date:', error);
      return [];
    }
  }

  async getAssessmentsBySection(sectionId: number) {
    try {
      return await this.getAll(`assessments/section/${sectionId}`);
    } catch (error) {
      console.error('Error fetching section assessments:', error);
      return [];
    }
  }

  async getAssessmentsByType(typeId: number) {
    try {
      return await this.getAll(`assessments/type/${typeId}`);
    } catch (error) {
      console.error('Error fetching assessments by type:', error);
      return [];
    }
  }

  async getCoursesByDepartment(department: string) {
    try {
      return await this.getAll(`courses/department/${department}`);
    } catch (error) {
      console.error('Error fetching courses by department:', error);
      return [];
    }
  }

  async getSections() {
    try {
      return await this.getAll('courses/sections');
    } catch (error) {
      console.error('Error fetching sections:', error);
      return [];
    }
  }

  async getAssessmentTypes() {
    try {
      return await this.getAll('assessments/types');
    } catch (error) {
      console.error('Error fetching assessment types:', error);
      return [];
    }
  }

  async getStudentByUserId(userId: number) {
    try {
      return await this.getAll(`students/user/${userId}`);
    } catch (error) {
      console.error('Error fetching student by user id:', error);
      return null;
    }
  }

  async getTeacherByUserId(userId: number) {
    try {
      return await this.getAll(`teachers/user/${userId}`);
    } catch (error) {
      console.error('Error fetching teacher by user id:', error);
      return null;
    }
  }

  async getUserByUsername(username: string) {
    try {
      return await this.getAll(`users/username/${username}`);
    } catch (error) {
      console.error('Error fetching user by username:', error);
      return null;
    }
  }

  async getUserByEmail(email: string) {
    try {
      return await this.getAll(`users/email/${email}`);
    } catch (error) {
      console.error('Error fetching user by email:', error);
      return null;
    }
  }
}


export const apiService = new ApiService();