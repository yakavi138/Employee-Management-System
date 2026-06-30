import Department from '../models/Department.js';
import Employee from '../models/Employee.js';

// @desc    Get all departments
// @route   GET /api/departments
// @access  Public
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({}).sort({ createdAt: -1 });
    
    // Add employee count to each department object
    const departmentsWithCount = await Promise.all(
      departments.map(async (dept) => {
        const count = await Employee.countDocuments({ department: dept._id });
        return {
          ...dept.toObject(),
          employeeCount: count,
        };
      })
    );
    
    res.status(200).json(departmentsWithCount);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get department by ID
// @route   GET /api/departments/:id
// @access  Public
export const getDepartmentById = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ message: 'Department not found' });
    }
    
    const count = await Employee.countDocuments({ department: dept._id });
    res.status(200).json({
      ...dept.toObject(),
      employeeCount: count,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create a new department
// @route   POST /api/departments
// @access  Public
export const createDepartment = async (req, res) => {
  try {
    const { name, code, description, managerId, location } = req.body;
    
    // Check if code or name already exists
    const codeExists = await Department.findOne({ code: code.toUpperCase() });
    if (codeExists) {
      return res.status(400).json({ message: 'Department code must be unique' });
    }

    const nameExists = await Department.findOne({ name });
    if (nameExists) {
      return res.status(400).json({ message: 'Department name must be unique' });
    }

    const department = new Department({
      name,
      code,
      description,
      managerId,
      location,
    });

    const savedDepartment = await department.save();
    res.status(201).json(savedDepartment);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Public
export const updateDepartment = async (req, res) => {
  try {
    const { name, code, description, managerId, location } = req.body;
    
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Check unique name if changed
    if (name && name !== department.name) {
      const nameExists = await Department.findOne({ name });
      if (nameExists) {
        return res.status(400).json({ message: 'Department name must be unique' });
      }
      department.name = name;
    }

    // Check unique code if changed
    if (code && code.toUpperCase() !== department.code) {
      const codeExists = await Department.findOne({ code: code.toUpperCase() });
      if (codeExists) {
        return res.status(400).json({ message: 'Department code must be unique' });
      }
      department.code = code;
    }

    if (description !== undefined) department.description = description;
    if (managerId !== undefined) department.managerId = managerId;
    if (location !== undefined) department.location = location;

    const updatedDepartment = await department.save();
    res.status(200).json(updatedDepartment);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a department
// @route   DELETE /api/departments/:id
// @access  Public
export const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Prevent deletion if employees are assigned
    const assignedEmployeesCount = await Employee.countDocuments({ department: department._id });
    if (assignedEmployeesCount > 0) {
      return res.status(400).json({
        message: `Cannot delete department: ${assignedEmployeesCount} employee(s) are currently assigned to it.`,
      });
    }

    await Department.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
