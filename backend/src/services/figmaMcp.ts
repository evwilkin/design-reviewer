/**
 * Figma MCP Service
 *
 * Connects to Figma MCP server to fetch design files and convert them to images.
 * Falls back to mock data if MCP is not available.
 */

import { MCPClientManager } from './mcpClient';

export interface FigmaDesignData {
  fileId: string;
  fileName: string;
  imageBuffer: Buffer;
  mimeType: string;
  metadata: {
    width: number;
    height: number;
    nodeCount: number;
  };
}

/**
 * Mock Figma service for testing without MCP
 */
export class MockFigmaService {
  async fetchDesign(figmaUrl: string): Promise<FigmaDesignData> {
    console.log('\n🧪 MOCK FIGMA: Simulating Figma file fetch');
    console.log(`   URL: ${figmaUrl}`);

    // Extract file ID from URL
    const fileIdMatch = figmaUrl.match(/\/(?:file|design)\/([a-zA-Z0-9]+)\//);
    const fileId = fileIdMatch ? fileIdMatch[1] : 'mock-file-id';

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Create a simple 1x1 PNG as mock image data
    // This is a minimal valid PNG (1x1 transparent pixel)
    const mockPngBuffer = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 dimensions
      0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
      0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, // IDAT chunk
      0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
      0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00,
      0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, // IEND chunk
      0x42, 0x60, 0x82
    ]);

    return {
      fileId,
      fileName: 'Mock Figma Design',
      imageBuffer: mockPngBuffer,
      mimeType: 'image/png',
      metadata: {
        width: 1440,
        height: 900,
        nodeCount: 25
      }
    };
  }
}

/**
 * Real Figma MCP Service
 */
export class FigmaMcpService {
  constructor(private mcpManager: MCPClientManager) {}

  async fetchDesign(figmaUrl: string): Promise<FigmaDesignData> {
    console.log('\n📐 Fetching Figma design via MCP...');
    console.log(`   URL: ${figmaUrl}`);

    try {
      // Check if Figma MCP is connected
      if (!this.mcpManager.isConnected('figma')) {
        throw new Error('Figma MCP server is not connected');
      }

      // Extract file ID from URL
      const fileIdMatch = figmaUrl.match(/\/(?:file|design)\/([a-zA-Z0-9]+)\//);
      if (!fileIdMatch) {
        throw new Error('Invalid Figma URL format');
      }
      const fileId = fileIdMatch[1];

      // Extract node ID from URL if present
      const nodeIdMatch = figmaUrl.match(/node-id=([0-9]+-[0-9]+)/);
      const nodeId = nodeIdMatch ? nodeIdMatch[1].replace('-', ':') : '';

      // Call Figma MCP tool to get screenshot
      console.log('   Calling Figma MCP: get_screenshot');
      const screenshotResponse = await this.mcpManager.callTool('figma', 'get_screenshot', {
        nodeId: nodeId,
        clientLanguages: 'typescript,javascript',
        clientFrameworks: 'react,patternfly'
      });

      // Response is already an object, not a JSON string
      console.log(`   ✅ Screenshot retrieved`);

      // Extract base64 image from response
      // MCP response format: { content: [{ type: 'image', data: 'base64...' }] }
      const imageBase64 = typeof screenshotResponse === 'string'
        ? screenshotResponse
        : screenshotResponse.content?.[0]?.data || screenshotResponse.content?.[0]?.text || screenshotResponse.text || '';

      const imageBuffer = Buffer.from(imageBase64, 'base64');
      console.log(`   ✅ Image decoded: ${imageBuffer.length} bytes`);

      return {
        fileId,
        fileName: `Figma Design - ${fileId}`,
        imageBuffer,
        mimeType: 'image/png',
        metadata: {
          width: 0,
          height: 0,
          nodeCount: 0
        }
      };
    } catch (error) {
      console.error('   ❌ Figma MCP error:', error);
      throw error;
    }
  }
}

/**
 * Create Figma service (MCP or mock)
 */
export function createFigmaService(mcpManager?: MCPClientManager): FigmaMcpService | MockFigmaService {
  if (mcpManager && mcpManager.isConnected('figma')) {
    console.log('✅ Using Figma MCP service');
    return new FigmaMcpService(mcpManager);
  } else {
    console.log('⚠️  Figma MCP not available - using mock service');
    return new MockFigmaService();
  }
}
