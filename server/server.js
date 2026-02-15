const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const { v4: uuidv4 } = require('uuid');

// Load env vars
dotenv.config();

const connectDB = require('./config/db');
const { backendLogger } = require('./config/logger');

// Connect to Database
connectDB();

const app = express();

// --- Middleware ---
app.use(helmet());
app.use(cors({
    origin: '*', // Allow all for showcase/demo purposes. Validation logic can be added here.
    credentials: true
}));
app.use(express.json());

// Correlation ID Middleware
app.use((req, res, next) => {
    req.correlation_id = req.headers['x-correlation-id'] || uuidv4();
    res.setHeader('X-Correlation-ID', req.correlation_id);
    next();
});

// HTTP Logger
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        const message = `HTTP ${req.method} ${req.originalUrl} | ${res.statusCode} | ${duration}ms`;
        if (res.statusCode >= 400) {
            backendLogger.warn(message);
        } else {
            backendLogger.info(message);
        }
    });
    next();
});

// --- Routes ---
app.get('/', (req, res) => res.send('Code Showcase API is running...'));
app.use('/api/auth', require('./routes/auth'));

// Global Error Handler
app.use((err, req, res, next) => {
    backendLogger.error({
        msg: `Unhandled Error: ${err.message}`,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
    });
    res.status(500).json({ msg: 'An unexpected server error occurred.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    backendLogger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
