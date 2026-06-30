import React, { useState, useEffect } from 'react';
import { createDepartment, updateDepartment, fetchDepartmentById } from '../services/api';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle, 
  CheckCircle2, 
  FolderPlus, 
  FolderCheck 
} from 'lucide-react';

const DepartmentForm = ({ setCurrentPage, selectedId, setSelectedId }) => {
  const isEditMode = !!selectedId;

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    managerId: '',
    location: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      const loadDept = async () => {
        try {
          setLoading(true);
          const res = await fetchDepartmentById(selectedId);
          const dept = res.data;
          setFormData({
            name: dept.name,
            code: dept.code,
            description: dept.description || '',
            managerId: dept.managerId || '',
            location: dept.location,
          });
        } catch (err) {
          console.error('Error fetching department:', err);
          showAlert('danger', 'Failed to retrieve department details.');
        } finally {
          setLoading(false);
        }
      };

      loadDept();
    }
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
    setCurrentPage('departments');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'code' ? value.toUpperCase() : value,
    }));
    // Clear field-specific error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Department Name is required';
    
    if (!formData.code.trim()) {
      newErrors.code = 'Department Code is required';
    } else if (formData.code.length < 2 || formData.code.length > 10) {
      newErrors.code = 'Department Code must be between 2 and 10 characters';
    }

    if (!formData.location.trim()) newErrors.location = 'Location is required';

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
        await updateDepartment(selectedId, formData);
        showAlert('success', `Department "${formData.name}" updated successfully.`);
      } else {
        await createDepartment(formData);
        showAlert('success', `Department "${formData.name}" created successfully.`);
      }
    } catch (err) {
      console.error('Error saving department:', err);
      showAlert('danger', err.response?.data?.message || 'Error occurred while saving department.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div className="text-muted" style={{ fontSize: '1.2rem', fontWeight: 500 }}>
          Retrieving department details...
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
          <h1>{isEditMode ? 'Update Department' : 'Create Department'}</h1>
          <p>{isEditMode ? `Modifying settings for code: ${formData.code}` : 'Define a new organization division/unit.'}</p>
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
            {/* Department Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="name">Department Name *</label>
              <input
                id="name"
                name="name"
                type="text"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                placeholder="Human Resources"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            {/* Department Code */}
            <div className="form-group">
              <label className="form-label" htmlFor="code">Department Code *</label>
              <input
                id="code"
                name="code"
                type="text"
                className="form-input"
                value={formData.code}
                onChange={handleChange}
                placeholder="HR"
                disabled={isEditMode} // Usually code is immutable once set
              />
              {errors.code && <span className="form-error">{errors.code}</span>}
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label" htmlFor="location">Location *</label>
              <input
                id="location"
                name="location"
                type="text"
                className="form-input"
                value={formData.location}
                onChange={handleChange}
                placeholder="Building B, Room 201"
              />
              {errors.location && <span className="form-error">{errors.location}</span>}
            </div>

            {/* Manager ID */}
            <div className="form-group">
              <label className="form-label" htmlFor="managerId">Manager Employee ID (Optional)</label>
              <input
                id="managerId"
                name="managerId"
                type="text"
                className="form-input"
                value={formData.managerId}
                onChange={handleChange}
                placeholder="EMP-1002"
              />
            </div>

            {/* Description */}
            <div className="form-group full-width">
              <label className="form-label" htmlFor="description">Description (Optional)</label>
              <textarea
                id="description"
                name="description"
                rows="4"
                className="form-textarea"
                value={formData.description}
                onChange={handleChange}
                placeholder="Briefly describe the functions and goals of this department..."
              />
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
              disabled={submitting}
            >
              {submitting ? (
                <span>Saving Department...</span>
              ) : (
                <>
                  {isEditMode ? <FolderCheck size={18} /> : <FolderPlus size={18} />}
                  <span>{isEditMode ? 'Update Department' : 'Save Department'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentForm;
