const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas / Database
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // Allow connections from frontend dev server
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Core API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

// Modular Feature Routes (Developer Workspaces)
app.use('/api/assist', require('./routes/modules/assistRoutes'));
app.use('/api/resources', require('./routes/modules/resourceRoutes'));
app.use('/api/notes', require('./routes/modules/notesRoutes'));

// Base Health Check Endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'CampusLoop API Foundation',
    version: '0.1.0',
    status: 'Operational',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      campusAssist: '/api/assist/status',
      resourceSharing: '/api/resources/status',
      noteShare: '/api/notes/status'
    }
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🚀 CampusLoop Backend API running on port ${PORT}`);
  console.log(`🌐 API Base URL: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
