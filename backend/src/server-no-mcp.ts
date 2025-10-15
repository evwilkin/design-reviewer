import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import validateRoutes from './routes/validate';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'PatternFly Design Reviewer API',
    note: 'Running without MCP (for testing)'
  });
});

// API Routes
app.use('/api', validateRoutes);

// Base route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'PatternFly Design Reviewer API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      validate: 'POST /api/validate',
      validateInfo: 'GET /api/validate/info'
    }
  });
});

// Start Express server
app.listen(PORT, () => {
  console.log('🚀 Starting PatternFly Design Reviewer API...\n');
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check available at http://localhost:${PORT}/health`);
  console.log(`📝 API docs at http://localhost:${PORT}/api/validate/info\n`);
  console.log('⚠️  Running without MCP connections (for testing)\n');
});

// Export for testing
export { app };
