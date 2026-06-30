import React, { useState, useEffect } from 'react';
import { createEmployee, updateEmployee, fetchEmployeeById, fetchDepartments } from '../services/api';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle, 
  CheckCircle2, 
  UserPlus, 
  UserCheck 
} from 'lucide-react';

const EmployeeForm = ({ setCurrentPage, selectedId, setSelectedId }) => {
  const isEditMode = !!selectedId;
  
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    salary: '',
    joiningDate: '',
    isActive: true,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  // Load departments and prefill data if editing
  useEffect(() => {
    const initForm = async () => {
      try {
        setLoading(true);
        // Load departments list for dropdown
        const deptRes = await fetchDepartments();
        setDepartments(deptRes.data);

        if (isEditMode) {
          const empRes = await fetchEmployeeById(selectedId);
          const emp = empRes.data;
          
          // Format date to YYYY-MM-DD for date input
          const formattedDate = emp.joiningDate 
            ? new Date(emp.joiningDate).toISOString().split('T')[0] 
            : '';

          setFormData({
            name: emp.name,
            employeeId: emp.employeeId,
            email: emp.email,
            phone: emp.phone,
            designation: emp.designation,
            department: emp.department?._id || emp.department || '',
            salary: emp.salary,
            joiningDate: formattedDate,
            isActive: emp.isActive,
          });
        }
      } catch (err) {
        console.error('Error initializing form:', err);
        showAlert('danger', 'Failed to retrieve setup data.');
      } finally {
        setLoading(false);
      }
    };

    initForm();
  }, [selectedId, isEditMode]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    if (type === 'success') {
      setTimeout(() => {
        setAlert(null);
        handleBack();
      }, 2000);
    }
  };

  const handleBack = () => {
    setSelectedId(null);
    setCurrentPage('employees');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear specific field error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

    if (!formData.name.trim()) newErrors.name = 'Full Name is required';
    
    if (!formData.employeeId.trim()) {
      newErrors.employeeId = 'Employee ID is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please provide a valid email format';
    }

    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.designation.trim()) newErrors.designation = 'Designation is required';
    if (!formData.department) newErrors.department = 'Please select a department';
    
    if (formData.salary === '' || formData.salary === undefined) {
      newErrors.salary = 'Salary is required';
    } else if (Number(formData.salary) < 0) {
      newErrors.salary = 'Salary cannot be a negative value';
    }

    if (!formData.joiningDate) newErrors.joiningDate = 'Joining Date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showAlert('danger', 'Please fix the validation errors below.');
      return;
    }

    try {
      setSubmitting(true);
      if (isEditMode) {
        await updateEmployee(selectedId, formData);
        showAlert('success', `Employee "${formData.name}" updated successfully.`);
      } else {
        await createEmployee(formData);
        showAlert('success', `Employee "${formData.name}" registered successfully.`);
      }
    } catch (err) {
      console.error('Error saving employee:', err);
      showAlert('danger', err.response?.data?.message || 'Error occurred while saving employee record.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div className="text-muted" style={{ fontSize: '1.2rem', fontWeight: 500 }}>
          Retrieving employee details...
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="header-bar">
        <div className="header-title">
          <button 
            className="btn btn-secondary" 
            onClick={handleBack}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}
          >
            <ArrowLeft size={16} />
            <span>Back to List</span>
          </button>
          <h1>{isEditMode ? 'Update Employee Record' : 'Register New Employee'}</h1>
          <p>{isEditMode ? `Modifying profile details for ID: ${formData.employeeId}` : 'Add a new member to the organization workforce.'}</p>
        </div>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{alert.message}</span>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {/* Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name *</label>
              <input
                id="name"
                name="name"
                type="text"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            {/* Employee ID */}
            <div className="form-group">
              <label className="form-label" htmlFor="employeeId">Employee ID *</label>
              <input
                id="employeeId"
                name="employeeId"
                type="text"
                className="form-input"
                value={formData.employeeId}
                onChange={handleChange}
                placeholder="EMP-1004"
                disabled={isEditMode} // Usually ID is immutable once set
              />
              {errors.employeeId && <span className="form-error">{errors.employeeId}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                placeholder="johndoe@company.com"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                name="phone"
                type="text"
                className="form-input"
                value={formData.phone}
                onChange={handleChange}
                placeholder="123-456-7890"
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            {/* Designation */}
            <div className="form-group">
              <label className="form-label" htmlFor="designation">Designation *</label>
              <input
                id="designation"
                name="designation"
                type="text"
                className="form-input"
                value={formData.designation}
                onChange={handleChange}
                placeholder="Software Engineer"
              />
              {errors.designation && <span className="form-error">{errors.designation}</span>}
            </div>

            {/* Department */}
            <div className="form-group">
              <label className="form-label" htmlFor="department">Department *</label>
              <select
                id="department"
                name="department"
                className="form-select"
                value={formData.department}
                onChange={handleChange}
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
              {errors.department && <span className="form-error">{errors.department}</span>}
              {departments.length === 0 && (
                <span className="form-error" style={{ color: 'var(--warning-text)', backgroundColor: 'var(--warning-bg)', padding: '0.2rem 0.5rem', borderRadius: '4px', display: 'inline-block', marginTop: '0.25rem' }}>
                  No departments available. Create a department first!
                </span>
              )}
            </div>

            {/* Salary */}
            <div className="form-group">
              <label className="form-label" htmlFor="salary">Salary (USD) *</label>
              <input
                id="salary"
                name="salary"
                type="number"
                min="0"
                className="form-input"
                value={formData.salary}
                onChange={handleChange}
                placeholder="80000"
              />
              {errors.salary && <span className="form-error">{errors.salary}</span>}
            </div>

            {/* Joining Date */}
            <div className="form-group">
              <label className="form-label" htmlFor="joiningDate">Joining Date *</label>
              <input
                id="joiningDate"
                name="joiningDate"
                type="date"
                className="form-input"
                value={formData.joiningDate}
                onChange={handleChange}
              />
              {errors.joiningDate && <span className="form-error">{errors.joiningDate}</span>}
            </div>

            {/* Active Status */}
            <div className="form-group full-width">
              <label className="form-checkbox-container">
                <input
                  name="isActive"
                  type="checkbox"
                  className="form-checkbox"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Active Employee</span>
              </label>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '28px', marginTop: '0.25rem' }}>
                Inactive employees will be hidden from dashboard counts but kept in history records.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleBack}
              disabled={submitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting || departments.length === 0}
            >
              {submitting ? (
                <span>Saving Record...</span>
              ) : (
                <>
                  {isEditMode ? <UserCheck size={18} /> : <UserPlus size={18} />}
                  <span>{isEditMode ? 'Update Record' : 'Save Employee'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
