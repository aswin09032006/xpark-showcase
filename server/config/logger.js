const pino = require('pino');

// Simple logger configuration for showcase purposes
// In production, this would stream to files (error.log, combined.log)
// and have more complex rotation strategies.

const backendLogger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport: {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
            ignore: 'pid,hostname',
        }
    },
    redact: {
        paths: ['details.password', 'details.token', 'email'],
        censor: '*** MASKED ***',
    },
    base: { service: 'backend-api' },
});

module.exports = { backendLogger };
