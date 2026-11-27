import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes';
import studentRoutes from './routes/student.routes';
import academicRoutes from './routes/academic.routes';
import attendanceRoutes from './routes/attendance.routes';
import assignmentRoutes from './routes/assignment.routes';
import taskRoutes from './routes/task.routes';
import projectRoutes from './routes/project.routes';
import facultyRoutes from './routes/faculty.routes';
import performanceRoutes from './routes/performance.routes';
import certificateRoutes from './routes/certificate.routes';
import internshipRoutes from './routes/internship.routes';
import notificationRoutes from './routes/notification.routes';
import reportRoutes from './routes/report.routes';
import documentRoutes from './routes/document.routes';
import searchRoutes from './routes/search.routes';
import feeRoutes from './routes/fee.routes';
import path from 'path';

const app = express();

// Middleware
app.use(helmet({ crossOriginResourcePolicy: false })); // allow images/files
app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    const allowed = [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      process.env.CLIENT_URL
    ].filter(Boolean);
    if (allowed.includes(origin) || origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    return callback(null, true); // fallback allow for local dev
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/fees', feeRoutes);

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy' });
});

export default app;
