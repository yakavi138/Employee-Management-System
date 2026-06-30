import React, { useState, useEffect } from 'react';
import { fetchDepartments, deleteDepartment } from '../services/api';
import Modal from '../components/Modal';
import { 
  PlusCircle, 
  Edit2, 
  Trash2, 
  AlertCircle,
  CheckCircle2,
  Users
} from 'lucide-react';

const DepartmentList = ({ setCurrentPage, setSelectedId }) => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [targetDepartment, setTargetDepartment] = useState(null);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const res = await fetchDepartments();
      setDepartments(res.data);
    } catch (err) {
      console.error('Error fetching departments:', err);
      showAlert('danger', 'Failed to retrieve department records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleEdit = (id) => {
    setSelectedId(id);
    setCurrentPage('departments-form');
  };

  const triggerDeleteConfirm = (dept) => {
    // If employees are assigned, we can warn immediately or let the backend reject it.
    // Showing a warning dialog is nice, but we should let the user trigger the API delete to verify backend constraints,
    // which displays the API's failure message.
    setTargetDepartment(dept);
    setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!targetDepartment) return;
    try {
      await deleteDepartment(targetDepartment._id);
      showAlert('success', `Department "${targetDepartment.name}" deleted successfully.`);
      loadDepartments();
    } catch (err) {
      console.error('Error deleting department:', err);
      // Capture the message returned from backend: "Cannot delete department: X employees are assigned..."
      const errMsg = err.response?.data?.message || 'Error occurred while deleting department.';
      showAlert('danger', errMsg);
    } finally {
      setModalOpen(false);
      setTargetDepartment(null);
    }
  };

  return (
    <div>
      <div className="header-bar">
        <div className="header-title">
          <h1>Departments</h1>
          <p>Organize company structure, locations, and view staff distributions.</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setSelectedId(null);
            setCurrentPage('departments-form');
          }}
        >
          <PlusCircle size={18} />
          <span>Add Department</span>
        </button>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`} style={{ display: 'flex', alignItems: 'flex-start' }}>
          {alert.type === 'success' ? <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} /> : <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />}
          <span style={{ marginLeft: '0.5rem' }}>{alert.message}</span>
        </div>
      )}

      <div className="card">
        <div className="table-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Loading departments...
            </div>
          ) : departments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No departments registered. Click "Add Department" to create one.
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Department Name</th>
                  <th>Description</th>
                  <th>Manager ID</th>
                  <th>Location</th>
                  <th style={{ textAlign: 'center' }}>Staff Count</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept._id}>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{dept.code}</td>
                    <td style={{ fontWeight: 600 }}>{dept.name}</td>
                    <td style={{ maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={dept.description}>
                      {dept.description || <span className="text-muted">No description</span>}
                    </td>
                    <td>{dept.managerId || <em className="text-muted">Unassigned</em>}</td>
                    <td>{dept.location}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-neutral" style={{ minWidth: '45px', justifyContent: 'center', gap: '0.35rem' }}>
                        <Users size={12} />
                        {dept.employeeCount || 0}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem' }}
                          onClick={() => handleEdit(dept._id)}
                          title="Edit Department"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn btn-secondary btn-danger"
                          style={{ padding: '0.4rem' }}
                          onClick={() => triggerDeleteConfirm(dept)}
                          title="Delete Department"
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
        message={`Are you sure you want to permanently delete the department "${targetDepartment?.name}" (${targetDepartment?.code})?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setModalOpen(false);
          setTargetDepartment(null);
        }}
        confirmText="Delete Department"
      />
    </div>
  );
};

export default DepartmentList;
