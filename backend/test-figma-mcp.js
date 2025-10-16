/**
 * Test script to query Figma MCP tools
 */

const { createMCPClientManager } = require('./dist/services/mcpClient');
require('dotenv').config();

async function testFigmaMCP() {
  console.log('🔍 Testing Figma MCP connection...\n');

  try {
    // Create MCP manager
    const mcpManager = await createMCPClientManager();

    // Check if Figma is connected
    if (!mcpManager.isConnected('figma')) {
      console.log('❌ Figma MCP not connected');
      return;
    }

    console.log('✅ Figma MCP connected!\n');

    // List available tools
    console.log('📋 Querying available Figma MCP tools...\n');
    const tools = await mcpManager.listTools('figma');

    console.log('Available tools:');
    console.log(JSON.stringify(tools, null, 2));

    // Disconnect
    await mcpManager.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testFigmaMCP();
