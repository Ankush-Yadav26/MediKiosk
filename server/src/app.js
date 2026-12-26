const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load the workspace environment file regardless of the command's working directory.
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/consent', require('./routes/consentRoutes'));
app.use('/api/history', require('./routes/historyRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/documents', require('./routes/documentRoutes'));
app.use('/api/doctor', require('./routes/doctorRoutes'));
app.use('/api/livekit', require('./routes/livekitRoutes'));

// Serve the built client (present after `npm run build`); unknown page paths load the SPA
const clientDist = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get(/^\/(?!api\/|uploads\/).*/, (req, res, next) => {
  res.sendFile(path.join(clientDist, 'index.html'), (err) => err && next());
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Something went wrong on the server',
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
