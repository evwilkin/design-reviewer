/**
 * Test script to check Figma MCP screenshot response format
 */

const { createMCPClientManager } = require('./dist/services/mcpClient');
require('dotenv').config();

async function testFigmaScreenshot() {
  console.log('🔍 Testing Figma MCP screenshot response format...\n');

  try {
    const mcpManager = await createMCPClientManager();

    if (!mcpManager.isConnected('figma')) {
      console.log('❌ Figma MCP not connected');
      return;
    }

    console.log('✅ Figma MCP connected!\n');

    // Test get_screenshot with the URL's node ID
    const nodeId = '155:16077'; // From your URL: node-id=155-16077

    console.log(`📸 Calling get_screenshot for node: ${nodeId}\n`);
    const response = await mcpManager.callTool('figma', 'get_screenshot', {
      nodeId: nodeId,
      clientLanguages: 'typescript,javascript',
      clientFrameworks: 'react,patternfly'
    });

    console.log('Response type:', typeof response);
    console.log('Response structure:');
    console.log(JSON.stringify(response, null, 2));

    // Try to extract image data
    console.log('\n🔍 Attempting to extract image data...');

    if (typeof response === 'string') {
      console.log('✅ Response is a string (base64 image)');
      console.log('Length:', response.length);
    } else if (response.content) {
      console.log('✅ Response has content property');
      console.log('Content:', JSON.stringify(response.content, null, 2));
    } else if (response.text) {
      console.log('✅ Response has text property');
      console.log('Text length:', response.text.length);
    } else {
      console.log('⚠️ Unknown response structure');
      console.log('Keys:', Object.keys(response));
    }

    await mcpManager.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testFigmaScreenshot();
