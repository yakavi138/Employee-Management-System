# Employee Management System (MERN Stack)

A modern, responsive, and feature-rich full-stack Employee Management System built using the **MERN** stack (MongoDB, Express, React, Node.js). 

The system implements clean REST APIs for Employee and Department modules, database relational integrity constraints, and a premium frontend interface styled using custom CSS variables (with Dark Mode support).

---

## Features

### 🏢 Department Module
- **Create & Edit Departments**: Fields for Name, Code, Description, Manager ID, and Location.
- **Relational Employee Counts**: Automatically displays the number of active employees assigned to each department.
- **Relational Integrity Check**: Prevents deletion of a department if employees are currently assigned to it, ensuring data consistency.

### 👥 Employee Module
- **Create & Edit Employees**: Fields for Name, Employee ID, Email, Phone, Designation, Department (dynamic dropdown), Salary, Joining Date, and Active Status.
- **Search Functionality**: Instant, server-side filtering of employees by name.
- **Population**: Utilizes MongoDB `.populate()` to display department names in employee grids.

### 🎨 Modern UI/UX Design
- **Responsive Dashboard**: Beautiful layout showing workforce metrics, department distributions, and recent hires.
- **Premium Styling**: Structured layout with glassmorphic elements, soft shadows, hover transitions, and HSL custom property variables.
- **Dark Mode Toggle**: Fluid transition between light and dark modes with persistent local storage.
- **Validation & Alerts**: Complete form validation (e.g. Email format regex, salary bounds) and visual toast-style success/error alerts.

---

## Directory Structure

```text
EMS project/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection setup
│   ├── controllers/
│   │   ├── departmentController.js # CRUD & business constraints
│   │   └── employeeController.js   # CRUD & search filters
│   ├── models/
│   │   ├── Department.js       # Department Schema
│   │   └── Employee.js         # Employee Schema
│   ├── routes/
│   │   ├── departmentRoutes.js # Express router for departments
│   │   └── employeeRoutes.js   # Express router for employees
│   ├── .env                    # Config environment file
│   ├── package.json
│   └── server.js               # Server entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx      # Navigation sidebar & theme toggle
│   │   │   ├── StatCard.jsx    # Metrics widget
│   │   │   └── Modal.jsx       # Custom warning / deletion confirmation overlay
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx   # Organization metrics and summaries
│   │   │   ├── EmployeeList.jsx # Directory with search and actions
│   │   │   ├── EmployeeForm.jsx # Add/Edit employee record
│   │   │   ├── DepartmentList.jsx # Departments list with staff counts
│   │   │   └── DepartmentForm.jsx # Add/Edit department config
│   │   ├── services/
│   │   │   └── api.js          # Centralized Axios API request client
│   │   ├── App.jsx             # Shell container, theme manager, and state routing
│   │   ├── index.css           # Premium custom stylesheet
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md                   # Project documentation
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18+ recommended)
- [MongoDB](https://www.mongodb.com/) (running locally or a remote MongoDB Atlas connection URI)

### Local Configuration

1. **Backend Env Setup**:
   Create a `.env` file in the `backend/` folder (created automatically during setup):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/ems
   ```

2. **Frontend Env Setup (Optional)**:
   Create a `.env` file in the `frontend/` folder to customize the api endpoint if you run the backend on a different port:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Execution

To run the application, open two terminals:

#### Terminal 1: Backend Server
```bash
cd backend
npm install
npm run dev
```
*The server will start listening on port 5000 and connect to your local MongoDB service.*

#### Terminal 2: Frontend App
```bash
cd frontend
npm install
npm run dev
```
*Vite will compile the React client and serve it at `http://localhost:5173/`.*
