import express from 'express';
import cors from 'cors';
import { initDatabase, seedDatabase } from './database.js';
import tenantRoutes from './routes/tenants.js';
import maintenanceRoutes from './routes/maintenance.js';
import pricingRoutes from './routes/pricing.js';
import dashboardRoutes from './routes/dashboard.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { securityHeaders, rateLimiter } from './middleware/security.js';
import { validateQueryParams } from './middleware/validation.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware (must be first)
app.use(securityHeaders);

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use(rateLimiter);

// Request logging (development only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Property Intelligence Platform API is running' });
});

// Routes with validation
app.use('/api/tenants', validateQueryParams, tenantRoutes);
app.use('/api/maintenance', validateQueryParams, maintenanceRoutes);
app.use('/api/pricing', validateQueryParams, pricingRoutes);
app.use('/api/dashboard', validateQueryParams, dashboardRoutes);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server after database is ready
initDatabase()
  .then(() => seedDatabase())
  .then(() => {
    console.log('Database setup complete');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database setup error:', err);
    // Start server anyway so we can see errors
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} (database may not be ready)`);
    });
  });

