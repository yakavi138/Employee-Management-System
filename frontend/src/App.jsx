import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import DepartmentList from './pages/DepartmentList';
import DepartmentForm from './pages/DepartmentForm';
import Login from './pages/Login';

const App = () => {
  // Authentication states
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Page state routing: 'dashboard' | 'employees' | 'employees-form' | 'departments' | 'departments-form'
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedId, setSelectedId] = useState(null);
  
  // Theme state: 'light' | 'dark'
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light';
  });

  useEffect(() => {
    // Apply theme attribute to html tag
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setCurrentPage('dashboard');
  };

  // Render active page component
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard 
            setCurrentPage={setCurrentPage} 
            setSelectedId={setSelectedId} 
          />
        );
      case 'employees':
        return (
          <EmployeeList 
            setCurrentPage={setCurrentPage} 
            setSelectedId={setSelectedId} 
          />
        );
      case 'employees-form':
        return (
          <EmployeeForm 
            setCurrentPage={setCurrentPage} 
            selectedId={selectedId} 
            setSelectedId={setSelectedId} 
          />
        );
      case 'departments':
        return (
          <DepartmentList 
            setCurrentPage={setCurrentPage} 
            setSelectedId={setSelectedId} 
          />
        );
      case 'departments-form':
        return (
          <DepartmentForm 
            setCurrentPage={setCurrentPage} 
            selectedId={selectedId} 
            setSelectedId={setSelectedId} 
          />
        );
      default:
        return (
          <Dashboard 
            setCurrentPage={setCurrentPage} 
            setSelectedId={setSelectedId} 
          />
        );
    }
  };

  // If not authenticated, render Login Page
  if (!token) {
    return <Login setToken={setToken} setUser={setUser} />;
  }

  return (
    <div className="app-container">
      {/* Navigation Sidebar */}
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        theme={theme}
        toggleTheme={toggleTheme}
        handleLogout={handleLogout}
        user={user}
      />
      
      {/* Main Content Area */}
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
