import React, { useState, useEffect } from 'react';
import { fetchEmployees, deleteEmployee } from '../services/api';
import Modal from '../components/Modal';
import { 
  Search, 
  PlusCircle, 
  Edit2, 
  Trash2, 
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

const EmployeeList = ({ setCurrentPage, setSelectedId }) => {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [targetEmployee, setTargetEmployee] = useState(null);

  const loadEmployees = async (searchVal = '') => {
    try {
      setLoading(true);
      const res = await fetchEmployees(searchVal);
      setEmployees(res.data);
    } catch (err) {
      console.error('Error fetching employees:', err);
      showAlert('danger', 'Failed to retrieve employee records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search input
    const delayDebounceFn = setTimeout(() => {
      loadEmployees(searchTerm);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleEdit = (id) => {
    setSelectedId(id);
    setCurrentPage('employees-form');
  };

  const triggerDeleteConfirm = (emp) => {
    setTargetEmployee(emp);
    setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!targetEmployee) return;
    try {
      await deleteEmployee(targetEmployee._id);
      showAlert('success', `Employee "${targetEmployee.name}" deleted successfully.`);
      loadEmployees(searchTerm);
    } catch (err) {
      console.error('Error deleting employee:', err);
      showAlert('danger', err.response?.data?.message || 'Error occurred while deleting employee.');
    } finally {
      setModalOpen(false);
      setTargetEmployee(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div>
      <div className="header-bar">
        <div className="header-title">
          <h1>Employee Directory</h1>
          <p>Manage, search, and update records for all organization staff.</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setSelectedId(null);
            setCurrentPage('employees-form');
          }}
        >
          <PlusCircle size={18} />
          <span>Add Employee</span>
        </button>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{alert.message}</span>
        </div>
      )}

      <div className="card">
        {/* Search Bar */}
        <div className="search-container">
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search employees by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Table list */}
        <div className="table-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Loading employee list...
            </div>
          ) : employees.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              {searchTerm ? 'No employees matches your search.' : 'No employees registered. Click "Add Employee" to create one.'}
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Contact Info</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td style={{ fontWeight: 700 }}>{emp.employeeId}</td>
                    <td style={{ fontWeight: 600 }}>{emp.name}</td>
                    <td>
                      <div style={{ fontSize: '0.9rem' }}>{emp.email}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{emp.phone}</div>
                    </td>
                    <td>{emp.designation}</td>
                    <td style={{ fontWeight: 500, color: 'var(--secondary)' }}>
                      {emp.department ? emp.department.name : <em style={{ color: 'var(--danger)' }}>Unassigned</em>}
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(emp.salary)}</td>
                    <td>{formatDate(emp.joiningDate)}</td>
                    <td>
                      <span className={`badge ${emp.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {emp.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem' }}
                          onClick={() => handleEdit(emp._id)}
                          title="Edit Employee"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn btn-secondary btn-danger"
                          style={{ padding: '0.4rem' }}
                          onClick={() => triggerDeleteConfirm(emp)}
                          title="Delete Employee"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={modalOpen}
        title="Confirm Deletion"
        message={`Are you sure you want to permanently delete employee "${targetEmployee?.name}" (${targetEmployee?.employeeId})? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setModalOpen(false);
          setTargetEmployee(null);
        }}
        confirmText="Delete Record"
      />
    </div>
  );
};

export default EmployeeList;
