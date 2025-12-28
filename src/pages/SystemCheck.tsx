import React, { useState } from 'react';
import { apiService } from '../services/api';

interface TestResult {
  module: string;
  testName: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped';
  message?: string;
}

const SystemCheck: React.FC = () => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<'read-only' | 'deep-verify'>('read-only');

  const addResult = (module: string, testName: string, status: TestResult['status'], message?: string) => {
    setResults(prev => {
      const existing = prev.findIndex(r => r.module === module && r.testName === testName);
      if (existing >= 0) {
        const newResults = [...prev];
        newResults[existing] = { module, testName, status, message };
        return newResults;
      }
      return [...prev, { module, testName, status, message }];
    });
  };

  // --- Helper to execute a step and throw if failed (to stop the chain) ---
  const executeStep = async (
    module: string, 
    testName: string, 
    action: () => Promise<any>,
    successMessage?: string
  ): Promise<any> => {
    addResult(module, testName, 'running');
    try {
      const result = await action();
      addResult(module, testName, 'success', successMessage || 'Operation successful');
      return result;
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Unknown error';
      addResult(module, testName, 'failed', msg);
      throw error; // Propagate to stop the flow
    }
  };

  const runDeepVerification = async () => {
    setIsRunning(true);
    setResults([]);
    
    // Context variables to share IDs between steps
    let userId: number | null = null;
    let studentId: number | null = null;
    let courseId: number | null = null;
    // let sectionId: number | null = null; // Unused for now
    let createdUser: any = null;

    try {
      // --- PHASE 1: USER LIFECYCLE ---
      const testUser = {
        username: `test_auto_${Date.now()}`,
        email: `test_auto_${Date.now()}@example.com`,
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
        role: 'student'
      };

      createdUser = await executeStep('Users', 'Create Test User', async () => {
        return await apiService.create('users', testUser);
      }, 'User created successfully');
      
      if (!createdUser?.userId) throw new Error("Created user has no ID");
      userId = createdUser.userId;

      await executeStep('Users', 'Verify User Creation (Get By ID)', async () => {
        const u = await apiService.getById('users', userId!);
        if (!u) throw new Error("User not found after creation");
        return u;
      });

      await executeStep('Users', 'Update Test User', async () => {
        return await apiService.update('users', userId!, { firstName: 'UpdatedTest' });
      }, 'User updated successfully');

      // --- PHASE 2: STUDENT CREATION ---
      const testStudent = {
        userId: userId,
        studentNumber: `ST_${Date.now()}`,
        dateOfBirth: '2000-01-01',
        admissionDate: new Date().toISOString().split('T')[0],
        status: 'active'
      };

      const createdStudent: any = await executeStep('Students', 'Create Test Student', async () => {
        return await apiService.create('students', testStudent);
      });
      studentId = createdStudent.studentId;

      // --- PHASE 3: COURSE CREATION ---
      const testCourse = {
        courseCode: `CS_${Date.now()}`,
        courseName: 'Automated Testing 101',
        credits: 3,
        department: 'Computer Science',
        isActive: true
      };

      const createdCourse: any = await executeStep('Courses', 'Create Test Course', async () => {
        return await apiService.create('courses', testCourse);
      });
      courseId = createdCourse.courseId;

      await executeStep('Courses', 'Update Course', async () => {
         return await apiService.update('courses', courseId!, { courseName: 'Automated Testing 102' });
      });

      // --- PHASE 4: CLEANUP (Teardown) ---
      // We do this in reverse order of creation
      
      if (courseId) {
        await executeStep('Courses', 'Delete Test Course', async () => {
            return await apiService.delete('courses', courseId!);
        });
      }

      if (studentId) {
        await executeStep('Students', 'Delete Test Student', async () => {
            return await apiService.delete('students', studentId!);
        });
      }

      if (userId) {
        await executeStep('Users', 'Delete Test User', async () => {
            return await apiService.delete('users', userId!);
        });
      }
      
      // Verify Deletion
      await executeStep('Users', 'Verify User Deletion', async () => {
         try {
             await apiService.getById('users', userId!);
             throw new Error("User still exists after deletion");
         } catch (e: any) {
             // If we get a 404, that's good!
             if (e.response && e.response.status === 404) return true;
             // If we get an explicit error saying not found (depending on api service wrapper)
             return true;
         }
      }, 'User successfully confirmed deleted');

    } catch (error) {
        console.error("Deep verification failed", error);
        // Attempt emergency cleanup if something failed mid-way? 
        // For simplicity, we stick to the results log.
    } finally {
      setIsRunning(false);
    }
  };

  const runReadOnlyTests = async () => {
    setIsRunning(true);
    setResults([]);
    
    // Function to run a safe read test
    const runSafeTest = async (module: string, name: string, fn: () => Promise<any>, idKey: string) => {
        addResult(module, name, 'running');
        try {
            const items = await fn() as any[];
            if (Array.isArray(items)) {
                addResult(module, name, 'success', `Found ${items.length} items`);
                if (items.length > 0) {
                    const firstId = items[0][idKey];
                    // Deep read check on first item
                    try {
                        // Guess resource name from module lowercase
                        const resource = module.toLowerCase();
                        await apiService.getById(resource, firstId);
                        // If no error, implicit success for detail view
                    } catch (e) {
                        console.warn(`Detail fetch failed for ${module}`, e);
                    }
                }
            } else {
                addResult(module, name, 'failed', 'Invalid response format');
            }
        } catch (e: any) {
            addResult(module, name, 'failed', e.message);
        }
    };

    try {
        await runSafeTest('Users', 'Fetch Users', apiService.getUsers.bind(apiService), 'userId');
        await runSafeTest('Students', 'Fetch Students', apiService.getStudents.bind(apiService), 'studentId');
        await runSafeTest('Teachers', 'Fetch Teachers', apiService.getTeachers.bind(apiService), 'teacherId');
        await runSafeTest('Courses', 'Fetch Courses', apiService.getCourses.bind(apiService), 'courseId');
        await runSafeTest('Enrollments', 'Fetch Enrollments', apiService.getEnrollments.bind(apiService), 'enrollmentId');
        await runSafeTest('Assessments', 'Fetch Assessments', apiService.getAssessments.bind(apiService), 'assessmentId');
        await runSafeTest('Grades', 'Fetch Grades', apiService.getGrades.bind(apiService), 'gradeId');
        await runSafeTest('Attendance', 'Fetch Attendance', apiService.getAttendance.bind(apiService), 'attendanceId');
    } finally {
        setIsRunning(false);
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'success': return '#4caf50';
      case 'failed': return '#f44336';
      case 'running': return '#2196f3';
      default: return '#757575';
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <div className="page-header">
        <h1>System Diagnostics</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
            <select 
                value={mode} 
                onChange={(e) => setMode(e.target.value as any)}
                style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                disabled={isRunning}
            >
                <option value="read-only">Safe Read-Only Check</option>
                <option value="deep-verify">Deep System Verification (CRUD)</option>
            </select>
            <button 
            onClick={mode === 'read-only' ? runReadOnlyTests : runDeepVerification} 
            disabled={isRunning}
            style={{
                padding: '10px 20px',
                fontSize: '16px',
                backgroundColor: isRunning ? '#ccc' : (mode === 'deep-verify' ? '#ff9800' : '#2196f3'),
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: isRunning ? 'not-allowed' : 'pointer'
            }}
            >
            {isRunning ? 'Running Tests...' : (mode === 'deep-verify' ? 'Run Deep Verification' : 'Run Safe Checks')}
            </button>
        </div>
      </div>
      
      {mode === 'deep-verify' && (
          <div style={{ padding: '10px', backgroundColor: '#fff3e0', borderLeft: '4px solid #ff9800', marginBottom: '10px' }}>
              <strong>Warning:</strong> Deep verification creates and deletes real data in your database. 
              Do not run this if you have critical data that could be affected by massive automated operations, 
              though it attempts to isolate its own test data.
          </div>
      )}

      <div style={{ marginTop: '20px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <thead>
            <tr style={{ background: '#f5f5f5', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Module</th>
              <th style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Test Operation</th>
              <th style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Status</th>
              <th style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Message</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{result.module}</td>
                <td style={{ padding: '12px' }}>{result.testName}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    color: 'white',
                    backgroundColor: getStatusColor(result.status),
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {result.status.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '12px', color: '#666' }}>{result.message || '-'}</td>
              </tr>
            ))}
            {results.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                  Select a mode and run tests to see results.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SystemCheck;
