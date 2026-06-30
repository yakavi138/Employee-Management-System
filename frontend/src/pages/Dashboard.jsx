import React, { useState, useEffect } from 'react';
import { fetchEmployees, fetchDepartments } from '../services/api';
import StatCard from '../components/StatCard';
import { 
  Users, 
  UserCheck, 
  Building2, 
  PlusCircle, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

const Dashboard = ({ setCurrentPage, setSelectedId }) => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [empRes, deptRes] = await Promise.all([
          fetchEmployees(),
          fetchDepartments(),
        ]);
        setEmployees(empRes.data);
        setDepartments(deptRes.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard metrics. Please ensure the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.isActive).length;
  const totalDepartments = departments.length;

  // Get recently added employees (up to 5)
  const recentEmployees = [...employees]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div className="text-muted" style={{ fontSize: '1.2rem', fontWeight: 500 }}>
          Loading dashboard metrics...
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="header-bar">
        <div className="header-title">
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here is a summary of your organization's workforce metrics.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => setCurrentPage('departments-form')}
          >
            <PlusCircle size={18} />
            <span>Add Dept</span>
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => setCurrentPage('employees-form')}
          >
            <PlusCircle size={18} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards Row */}
      <div className="stats-grid">
        <StatCard 
          title="Total Employees" 
          value={totalEmployees} 
          icon={Users} 
          color="#6366f1" 
        />
        <StatCard 
          title="Active Staff" 
          value={activeEmployees} 
          icon={UserCheck} 
          color="#10b981" 
        />
        <StatCard 
          title="Total Departments" 
          value={totalDepartments} 
          icon={Building2} 
          color="#8b5cf6" 
        />
        <StatCard 
          title="Active Ratio" 
          value={totalEmployees > 0 ? `${Math.round((activeEmployees / totalEmployees) * 100)}%` : '0%'} 
          icon={TrendingUp} 
          color="#f59e0b" 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
        {/* Department Workforce Breakdown */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Department Distribution</h2>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              onClick={() => setCurrentPage('departments')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>
          
          <div className="table-container">
            {departments.length === 0 ? (
              <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>
                No departments found. Start by adding a department!
              </p>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Department Name</th>
                    <th>Location</th>
                    <th style={{ textAlign: 'center' }}>Staff Assigned</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => (
                    <tr key={dept._id}>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{dept.code}</td>
                      <td style={{ fontWeight: 600 }}>{dept.name}</td>
                      <td>{dept.location}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="badge badge-neutral" style={{ minWidth: '35px', justifyContent: 'center' }}>
                          {dept.employeeCount || 0}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recently Added Employees */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Additions</h2>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              onClick={() => setCurrentPage('employees')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentEmployees.length === 0 ? (
              <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>
                No employees registered yet.
              </p>
            ) : (
              recentEmployees.map((emp) => (
                <div 
                  key={emp._id}
                  onClick={() => {
                    setSelectedId(emp._id);
                    setCurrentPage('employees-form');
                  }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem', 
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                  className="recent-employee-row"
                >
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{emp.name}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {emp.designation} • {emp.department?.name || 'Unassigned'}
                    </p>
                  </div>
                  <span className={`badge ${emp.isActive ? 'badge-success' : 'badge-danger'}`}>
                    {emp.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
