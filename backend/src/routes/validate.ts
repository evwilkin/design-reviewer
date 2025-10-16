import { Router, Request, Response } from 'express';
import multer from 'multer';
import { createGeminiVisionService } from '../services/geminiVision';
import { createMockGeminiVisionService } from '../services/mockGeminiVision';
import { createValidationEngine } from '../services/validationEngine';
import { createFigmaService } from '../services/figmaMcp';
import { createFigmaDirectAnalyzer } from '../services/figmaDirectAnalyzer';
import { MCPClientManager } from '../services/mcpClient';

const router = Router();

// MCP manager will be injected by server.ts
let mcpManager: MCPClientManager | null = null;

export function setMCPManager(manager: MCPClientManager) {
  mcpManager = manager;
}

// Configure multer for memory storage (files will be in req.file.buffer)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

/**
 * POST /api/validate
 *
 * Validates a design screenshot against PatternFly design system standards.
 *
 * Request body:
 * - screenshot: File (image/png, image/jpeg, etc.)
 *
 * Response:
 * - ValidationResult with score, issues, and positive feedback
 */
router.post('/validate', upload.single('screenshot'), async (req: Request, res: Response) => {
  try {
    console.log('\n📸 Received validation request');

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        error: 'No screenshot provided',
        message: 'Please upload a screenshot file'
      });
    }

    console.log(`   File: ${req.file.originalname}`);
    console.log(`   Size: ${(req.file.size / 1024).toFixed(2)} KB`);
    console.log(`   Type: ${req.file.mimetype}`);

    // Initialize services
    // Use mock service if API key is not configured
    const hasApiKey = !!process.env.GOOGLE_GEMINI_API_KEY;
    const visionService = hasApiKey
      ? createGeminiVisionService()
      : createMockGeminiVisionService();

    if (!hasApiKey) {
      console.log('\n⚠️  GOOGLE_GEMINI_API_KEY not found - using mock data for testing');
    }

    const validationEngine = createValidationEngine();

    // Step 1: Analyze screenshot with Gemini Vision (or mock)
    const analysisMethod = hasApiKey ? 'Gemini Vision' : 'Mock Data';
    console.log(`\n🔍 Analyzing screenshot with ${analysisMethod}...`);
    const analysis = await visionService.analyzeDesignScreenshot(
      req.file.buffer,
      req.file.mimetype
    );
    console.log(`✅ ${analysisMethod} analysis complete`);

    // Step 2: Validate design with Validation Engine
    console.log('\n🔍 Running validation engine...');
    const validationResult = await validationEngine.validate(analysis);
    console.log('✅ Validation complete');

    // Return results
    console.log(`\n📊 Results: Score ${validationResult.summary.overallScore}/100`);
    console.log(`   Issues: ${validationResult.summary.totalIssues}`);
    console.log(`   Positives: ${validationResult.positives.length}\n`);

    return res.status(200).json({
      success: true,
      result: validationResult,
      metadata: {
        filename: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        timestamp: new Date().toISOString(),
        mockMode: !hasApiKey
      }
    });

  } catch (error: any) {
    console.error('❌ Validation error:', error);

    // Check for specific error types
    if (error.message && error.message.includes('API key')) {
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Google Gemini API key is not configured. Please set GOOGLE_GEMINI_API_KEY in environment variables.'
      });
    }

    if (error.message && error.message.includes('Gemini Vision')) {
      return res.status(500).json({
        error: 'AI analysis error',
        message: 'Failed to analyze screenshot with Gemini Vision API',
        details: error.message
      });
    }

    // Generic error response
    return res.status(500).json({
      error: 'Validation failed',
      message: error.message || 'An unexpected error occurred during validation'
    });
  }
});

/**
 * GET /api/validate/info
 *
 * Returns information about the validation API
 */
router.get('/validate/info', (req: Request, res: Response) => {
  res.status(200).json({
    endpoint: '/api/validate',
    method: 'POST',
    description: 'Validates a design screenshot against PatternFly design system standards',
    parameters: {
      screenshot: {
        type: 'file',
        required: true,
        description: 'Screenshot image file (PNG, JPEG, etc.)',
        maxSize: '10MB'
      }
    },
    response: {
      success: 'boolean',
      result: {
        summary: {
          overallScore: 'number (0-100)',
          totalIssues: 'number',
          issuesByCategory: 'object',
          issuesBySeverity: 'object'
        },
        positives: 'array of positive feedback items',
        issues: 'array of validation issues'
      },
      metadata: {
        filename: 'string',
        size: 'number',
        mimetype: 'string',
        timestamp: 'ISO 8601 datetime'
      }
    },
    validationCategories: [
      'components - PatternFly component usage',
      'layout - Spacing, alignment, and grid',
      'colors - Color palette adherence',
      'typography - Font families and hierarchy',
      'accessibility - WCAG compliance'
    ],
    severityLevels: [
      'error - Critical issues (accessibility violations, missing elements)',
      'warning - Best practice violations',
      'info - Suggestions and observations'
    ]
  });
});

/**
 * POST /api/validate/figma
 *
 * Validates a Figma design URL against PatternFly design system standards.
 *
 * Request body:
 * - figmaUrl: string (Figma file or design URL)
 *
 * Response:
 * - ValidationResult with score, issues, and positive feedback
 */
router.post('/validate/figma', async (req: Request, res: Response) => {
  try {
    console.log('\n🎨 Received Figma validation request');

    const { figmaUrl } = req.body;

    // Validate request
    if (!figmaUrl) {
      return res.status(400).json({
        error: 'No Figma URL provided',
        message: 'Please provide a figmaUrl in the request body'
      });
    }

    // Validate Figma URL format
    const figmaUrlPattern = /^https:\/\/(www\.)?figma\.com\/(file|design)\/[a-zA-Z0-9]+\/.+/;
    if (!figmaUrlPattern.test(figmaUrl)) {
      return res.status(400).json({
        error: 'Invalid Figma URL',
        message: 'Please provide a valid Figma file or design URL'
      });
    }

    console.log(`   URL: ${figmaUrl}`);

    // Initialize services
    const hasApiKey = !!process.env.GOOGLE_GEMINI_API_KEY;
    const visionService = hasApiKey
      ? createGeminiVisionService()
      : createMockGeminiVisionService();

    const figmaService = createFigmaService(mcpManager || undefined); // Will use mock if MCP not available
    const validationEngine = createValidationEngine();

    // Step 1: Fetch Figma design
    console.log('\n📐 Fetching Figma design...');
    const figmaData = await figmaService.fetchDesign(figmaUrl);
    console.log(`✅ Figma design fetched: ${figmaData.fileName}`);
    console.log(`   Dimensions: ${figmaData.metadata.width}x${figmaData.metadata.height}`);

    // Step 2: Analyze with Gemini Vision (or mock)
    const analysisMethod = hasApiKey ? 'Gemini Vision' : 'Mock Data';
    console.log(`\n🔍 Analyzing Figma design with ${analysisMethod}...`);
    const analysis = await visionService.analyzeDesignScreenshot(
      figmaData.imageBuffer,
      figmaData.mimeType
    );
    console.log(`✅ ${analysisMethod} analysis complete`);

    // Step 3: Validate design with Validation Engine
    console.log('\n🔍 Running validation engine...');
    const validationResult = await validationEngine.validate(analysis);
    console.log('✅ Validation complete');

    // Return results
    console.log(`\n📊 Results: Score ${validationResult.summary.overallScore}/100`);
    console.log(`   Issues: ${validationResult.summary.totalIssues}`);
    console.log(`   Positives: ${validationResult.positives.length}\n`);

    return res.status(200).json({
      success: true,
      result: validationResult,
      metadata: {
        figmaUrl,
        fileId: figmaData.fileId,
        fileName: figmaData.fileName,
        dimensions: {
          width: figmaData.metadata.width,
          height: figmaData.metadata.height
        },
        timestamp: new Date().toISOString(),
        mockMode: !hasApiKey
      }
    });

  } catch (error: any) {
    console.error('❌ Figma validation error:', error);

    // Check for specific error types
    if (error.message && error.message.includes('Figma MCP')) {
      return res.status(500).json({
        error: 'Figma integration error',
        message: 'Figma MCP server is not available. Using mock data for testing.'
      });
    }

    if (error.message && error.message.includes('API key')) {
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Google Gemini API key is not configured. The app will use mock data for testing.'
      });
    }

    if (error.message && error.message.includes('Invalid Figma URL')) {
      return res.status(400).json({
        error: 'Invalid URL',
        message: error.message
      });
    }

    // Generic error response
    return res.status(500).json({
      error: 'Validation failed',
      message: error.message || 'An unexpected error occurred during Figma validation'
    });
  }
});

/**
 * POST /api/validate/figma-direct
 *
 * Validates a Figma design URL using direct MCP data analysis (no image export).
 * Analyzes design structure, components, variables, and metadata directly from Figma.
 *
 * Request body:
 * - figmaUrl: string (Figma file or design URL with optional node-id)
 *
 * Response:
 * - ValidationResult with score, issues, and positive feedback
 */
router.post('/validate/figma-direct', async (req: Request, res: Response) => {
  try {
    console.log('\n🎨 Received Figma DIRECT validation request (no image export)');

    const { figmaUrl } = req.body;

    // Validate request
    if (!figmaUrl) {
      return res.status(400).json({
        error: 'No Figma URL provided',
        message: 'Please provide a figmaUrl in the request body'
      });
    }

    // Validate Figma URL format
    const figmaUrlPattern = /^https:\/\/(www\.)?figma\.com\/(file|design)\/[a-zA-Z0-9]+\/.+/;
    if (!figmaUrlPattern.test(figmaUrl)) {
      return res.status(400).json({
        error: 'Invalid Figma URL',
        message: 'Please provide a valid Figma file or design URL'
      });
    }

    console.log(`   URL: ${figmaUrl}`);

    // Check if MCP is available
    if (!mcpManager || !mcpManager.isConnected('figma')) {
      return res.status(503).json({
        error: 'Figma MCP not available',
        message: 'Direct Figma analysis requires Figma MCP connection. Please enable Figma MCP in your desktop app.'
      });
    }

    // Initialize services
    const figmaDirectAnalyzer = createFigmaDirectAnalyzer(mcpManager);
    const validationEngine = createValidationEngine();

    // Step 1: Analyze Figma design directly from MCP data
    console.log('\n📐 Analyzing Figma design (direct MCP data)...');
    const analysis = await figmaDirectAnalyzer.analyzeDesign({ figmaUrl });
    console.log(`✅ Direct analysis complete`);

    // Step 2: Validate design with Validation Engine
    console.log('\n🔍 Running validation engine...');
    const validationResult = await validationEngine.validate(analysis);
    console.log('✅ Validation complete');

    // Return results
    console.log(`\n📊 Results: Score ${validationResult.summary.overallScore}/100`);
    console.log(`   Issues: ${validationResult.summary.totalIssues}`);
    console.log(`   Positives: ${validationResult.positives.length}\n`);

    return res.status(200).json({
      success: true,
      result: validationResult,
      metadata: {
        figmaUrl,
        analysisMethod: 'direct', // Indicates direct MCP analysis (no image)
        timestamp: new Date().toISOString(),
        mockMode: false
      }
    });

  } catch (error: any) {
    console.error('❌ Figma direct validation error:', error);

    return res.status(500).json({
      error: 'Validation failed',
      message: error.message || 'An unexpected error occurred during Figma direct validation'
    });
  }
});

export default router;
