import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: '📊 Dashboard', icon: '📊' },
    { path: '/users', label: '👥 Users', icon: '👥' },
    { path: '/students', label: '🎓 Students', icon: '🎓' },
    { path: '/teachers', label: '👨‍🏫 Teachers', icon: '👨‍🏫' },
    { path: '/courses', label: '📚 Courses', icon: '📚' },
    { path: '/enrollments', label: '📝 Enrollments', icon: '📝' },
    { path: '/assessments', label: '📋 Assessments', icon: '📋' },
    { path: '/grades', label: '🎯 Grades', icon: '🎯' },
    { path: '/attendance', label: '📅 Attendance', icon: '📅' },
    { path: '/results', label: '📄 Results', icon: '📄' },
    { path: '/system-check', label: '✅ System Check', icon: '✅' },
  ];

  return (
    <div className="app-container">
      <nav className="sidebar">
        <h3>Student Grading System</h3>
        <ul className="nav-links">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link 
                to={item.path} 
                className={location.pathname === item.path ? 'active' : ''}
              >
                <span>{item.icon}</span>
                <span>{item.label.replace(item.icon + ' ', '')}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;