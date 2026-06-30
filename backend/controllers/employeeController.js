import Employee from '../models/Employee.js';
import Department from '../models/Department.js';

// @desc    Get all employees
// @route   GET /api/employees
// @access  Public
export const getEmployees = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const employees = await Employee.find(query)
      .populate('department')
      .sort({ createdAt: -1 });

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get employee by ID
// @route   GET /api/employees/:id
// @access  Public
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('department');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Public
export const createEmployee = async (req, res) => {
  try {
    const { name, employeeId, email, phone, designation, department, salary, joiningDate, isActive } = req.body;

    // Verify department exists
    const departmentExists = await Department.findById(department);
    if (!departmentExists) {
      return res.status(400).json({ message: 'Assigned Department does not exist' });
    }

    // Check unique employeeId
    const employeeIdExists = await Employee.findOne({ employeeId });
    if (employeeIdExists) {
      return res.status(400).json({ message: 'Employee ID must be unique' });
    }

    // Check unique email
    const emailExists = await Employee.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email address must be unique' });
    }

    const employee = new Employee({
      name,
      employeeId,
      email,
      phone,
      designation,
      department,
      salary,
      joiningDate,
      isActive: isActive !== undefined ? isActive : true,
    });

    const savedEmployee = await employee.save();
    
    // Return populated employee record
    const populatedEmployee = await Employee.findById(savedEmployee._id).populate('department');
    
    res.status(201).json(populatedEmployee);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update an employee
// @route   PUT /api/employees/:id
// @access  Public
export const updateEmployee = async (req, res) => {
  try {
    const { name, employeeId, email, phone, designation, department, salary, joiningDate, isActive } = req.body;

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check department exists if changing
    if (department && department !== employee.department.toString()) {
      const departmentExists = await Department.findById(department);
      if (!departmentExists) {
        return res.status(400).json({ message: 'Assigned Department does not exist' });
      }
      employee.department = department;
    }

    // Check unique employeeId if changing
    if (employeeId && employeeId !== employee.employeeId) {
      const employeeIdExists = await Employee.findOne({ employeeId });
      if (employeeIdExists) {
        return res.status(400).json({ message: 'Employee ID must be unique' });
      }
      employee.employeeId = employeeId;
    }

    // Check unique email if changing
    if (email && email.toLowerCase() !== employee.email) {
      const emailExists = await Employee.findOne({ email: email.toLowerCase() });
      if (emailExists) {
        return res.status(400).json({ message: 'Email address must be unique' });
      }
      employee.email = email;
    }

    if (name !== undefined) employee.name = name;
    if (phone !== undefined) employee.phone = phone;
    if (designation !== undefined) employee.designation = designation;
    if (salary !== undefined) employee.salary = salary;
    if (joiningDate !== undefined) employee.joiningDate = joiningDate;
    if (isActive !== undefined) employee.isActive = isActive;

    const updatedEmployee = await employee.save();
    
    // Return populated updated record
    const populatedEmployee = await Employee.findById(updatedEmployee._id).populate('department');

    res.status(200).json(populatedEmployee);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete an employee
// @route   DELETE /api/employees/:id
// @access  Public
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await Employee.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Employee record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
