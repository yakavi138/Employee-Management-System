import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import departmentRoutes from './routes/departmentRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import authRoutes from './routes/authRoutes.js';
import User from './models/User.js';

// Load environmental variables
dotenv.config();

// Default admin user seeding logic
const seedAdminUser = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('No users found in database. Seeding default admin user...');
      await User.create({
        name: 'Admin User',
        email: 'admin@ems.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('Default admin user created successfully!');
      console.log('Credentials: admin@ems.com / admin123');
    }
  } catch (err) {
    console.error('Error seeding admin user:', err);
  }
};

// Connect to Database and Seed
connectDB().then(() => {
  seedAdminUser();
});

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/employees', employeeRoutes);

// Base route
app.get('/', (req, res) => {
  res.send('EMS API is running...');
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Not Found - ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
