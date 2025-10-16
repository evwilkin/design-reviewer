/**
 * MCP Client Manager
 *
 * This service manages connections to multiple MCP servers:
 * - PatternFly MCP: Design system rules and component guidelines
 * - Context7 MCP: PatternFly documentation
 * - Figma MCP: Figma design file access
 *
 * Note: Using require() for MCP SDK due to module resolution issues with TypeScript
 * TODO: Investigate proper ESM/CJS interop for @modelcontextprotocol/sdk
 */

// Use MCP SDK package.json exports
// @ts-ignore
const { Client } = require('@modelcontextprotocol/sdk/client');
// @ts-ignore
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
// @ts-ignore
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');

import { MCPServerConfig, MCPStdioConfig, MCPHttpConfig } from '../types';

export class MCPClientManager {
  private clients: Map<string, any> = new Map();
  private connected: boolean = false;

  constructor(private servers: MCPServerConfig[]) {}

  /**
   * Initialize and connect to all MCP servers
   */
  async connect(): Promise<void> {
    if (this.connected) {
      console.log('MCP clients already connected');
      return;
    }

    console.log(`\n🔌 Connecting to ${this.servers.length} MCP servers...`);

    for (const serverConfig of this.servers) {
      try {
        console.log(`  ↳ Connecting to ${serverConfig.name} (${serverConfig.type})...`);

        const client = new Client({
          name: `design-reviewer-client`,
          version: '1.0.0'
        });

        // Create appropriate transport based on type
        if (serverConfig.type === 'stdio') {
          const stdioConfig = serverConfig as MCPStdioConfig;
          const transport = new StdioClientTransport({
            command: stdioConfig.command,
            args: stdioConfig.args,
            env: stdioConfig.env
          });
          await client.connect(transport);
        } else if (serverConfig.type === 'http') {
          const httpConfig = serverConfig as MCPHttpConfig;
          const transport = new StreamableHTTPClientTransport(
            new URL(httpConfig.url),
            httpConfig.headers
          );
          await client.connect(transport);
        }

        this.clients.set(serverConfig.name, client);
        console.log(`  ✅ Connected to ${serverConfig.name}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`  ❌ Failed to connect to ${serverConfig.name}: ${errorMessage}`);
        // Don't throw - allow other servers to connect
      }
    }

    this.connected = true;
    console.log(`\n✅ MCP Connection complete: ${this.clients.size}/${this.servers.length} servers connected\n`);
  }

  /**
   * Get a specific MCP client by name
   */
  getClient(name: string): any | undefined {
    return this.clients.get(name);
  }

  /**
   * Check if a specific server is connected
   */
  isConnected(name: string): boolean {
    return this.clients.has(name);
  }

  /**
   * List all available tools from a server
   */
  async listTools(serverName: string): Promise<any> {
    const client = this.getClient(serverName);
    if (!client) {
      throw new Error(`MCP server '${serverName}' not connected`);
    }

    return await client.listTools();
  }

  /**
   * Call a tool on a specific MCP server
   */
  async callTool(
    serverName: string,
    toolName: string,
    args: Record<string, any>
  ): Promise<any> {
    const client = this.getClient(serverName);
    if (!client) {
      throw new Error(`MCP server '${serverName}' not connected`);
    }

    return await client.callTool({
      name: toolName,
      arguments: args
    });
  }

  /**
   * List all available resources from a server
   */
  async listResources(serverName: string): Promise<any> {
    const client = this.getClient(serverName);
    if (!client) {
      throw new Error(`MCP server '${serverName}' not connected`);
    }

    return await client.listResources();
  }

  /**
   * Read a resource from a specific MCP server
   */
  async readResource(serverName: string, uri: string): Promise<any> {
    const client = this.getClient(serverName);
    if (!client) {
      throw new Error(`MCP server '${serverName}' not connected`);
    }

    return await client.readResource({ uri });
  }

  /**
   * Disconnect all clients
   */
  async disconnect(): Promise<void> {
    console.log('\n🔌 Disconnecting MCP clients...');

    for (const [name, client] of this.clients.entries()) {
      try {
        await client.close();
        console.log(`  ✅ Disconnected from ${name}`);
      } catch (error) {
        console.error(`  ❌ Error disconnecting from ${name}:`, error);
      }
    }

    this.clients.clear();
    this.connected = false;
    console.log('✅ All MCP clients disconnected\n');
  }
}

/**
 * Create and initialize MCP client manager
 *
 * This will attempt to connect to MCP servers based on environment configuration.
 * Servers that fail to connect will be logged but won't prevent the app from starting.
 */
export async function createMCPClientManager(): Promise<MCPClientManager> {
  const servers: MCPServerConfig[] = [];

  // PatternFly MCP Server (stdio)
  if (process.env.PATTERNFLY_MCP_COMMAND) {
    servers.push({
      name: 'patternfly',
      type: 'stdio',
      command: process.env.PATTERNFLY_MCP_COMMAND,
      args: (process.env.PATTERNFLY_MCP_ARGS || '').split(' ').filter(Boolean)
    });
  }

  // Context7 MCP Server (HTTP)
  if (process.env.CONTEXT7_MCP_URL) {
    servers.push({
      name: 'context7',
      type: 'http',
      url: process.env.CONTEXT7_MCP_URL
    });
  }

  // Figma MCP Server (HTTP)
  if (process.env.FIGMA_MCP_URL) {
    const headers: Record<string, string> = {};

    // Add authentication if token is provided
    if (process.env.FIGMA_ACCESS_TOKEN && process.env.FIGMA_ACCESS_TOKEN !== 'your_figma_access_token_here') {
      headers['Authorization'] = `Bearer ${process.env.FIGMA_ACCESS_TOKEN}`;
    }

    servers.push({
      name: 'figma',
      type: 'http',
      url: process.env.FIGMA_MCP_URL,
      headers: Object.keys(headers).length > 0 ? headers : undefined
    });
  }

  if (servers.length === 0) {
    console.warn('\n⚠️  No MCP servers configured.');
    console.warn('    Set environment variables to enable MCP integration:');
    console.warn('    - PATTERNFLY_MCP_COMMAND and PATTERNFLY_MCP_ARGS');
    console.warn('    - CONTEXT7_MCP_URL');
    console.warn('    - FIGMA_MCP_COMMAND and FIGMA_MCP_ARGS (optional)\n');
  }

  const manager = new MCPClientManager(servers);
  await manager.connect();

  return manager;
}
