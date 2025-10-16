import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createMCPClientManager, MCPClientManager } from './services/mcpClient';
import validateRoutes, { setMCPManager } from './routes/validate';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Global MCP client manager
let mcpManager: MCPClientManager | null = null;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  const mcpStatus = mcpManager ? {
    patternfly: mcpManager.isConnected('patternfly'),
    context7: mcpManager.isConnected('context7'),
    figma: mcpManager.isConnected('figma')
  } : null;

  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'PatternFly Design Reviewer API',
    mcp: mcpStatus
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

// Initialize server with MCP connections
async function startServer() {
  try {
    // Initialize MCP client manager
    console.log('🚀 Starting PatternFly Design Reviewer API...\n');
    mcpManager = await createMCPClientManager();

    // Inject MCP manager into routes
    setMCPManager(mcpManager);

    // Start Express server
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`📋 Health check available at http://localhost:${PORT}/health\n`);
    });

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n🛑 Shutting down gracefully...');
      if (mcpManager) {
        await mcpManager.disconnect();
      }
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.log('\n🛑 Shutting down gracefully...');
      if (mcpManager) {
        await mcpManager.disconnect();
      }
      process.exit(0);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

// Export for testing
export { app, mcpManager };
