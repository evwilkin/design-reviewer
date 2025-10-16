# Figma MCP Integration Setup

This guide explains how to connect the Design Reviewer to the real Figma MCP server to fetch actual designs from Figma URLs.

## Current Status

✅ **Code is ready** - The application is configured to use Figma MCP when available
⚠️ **MCP SDK issue** - We have a known module resolution issue with `@modelcontextprotocol/sdk`
🔄 **Using mock data** - Currently using `server-no-mcp.js` which falls back to mock Figma service

## How to Enable Real Figma Integration

### Option 1: Local Figma MCP (Recommended)

1. **Enable Figma MCP in Figma Desktop App**
   - Open Figma desktop application
   - Go to Preferences/Settings
   - Find "MCP Server" settings
   - Enable the local MCP server
   - The server will run at `http://127.0.0.1:3845/mcp`

2. **Update `.env`** (already configured)
   ```bash
   FIGMA_MCP_URL=http://127.0.0.1:3845/mcp
   ```

3. **Fix MCP SDK Module Resolution**

   The issue is in [backend/src/services/mcpClient.ts:15](backend/src/services/mcpClient.ts#L15):
   ```typescript
   const { Client } = require('@modelcontextprotocol/sdk/dist/cjs/client/index.js');
   ```

   This path doesn't match the actual package structure. Options to fix:
   - **Option A**: Use a different MCP SDK version
   - **Option B**: Import directly without the nested `/dist/cjs` path
   - **Option C**: Use HTTP requests directly to the MCP endpoint

4. **Run with MCP Support**
   ```bash
   cd backend
   npm run build
   node dist/server.js
   ```

### Option 2: Remote Figma MCP

Alternatively, use Figma's hosted MCP server:

```bash
# In backend/.env
FIGMA_MCP_URL=https://mcp.figma.com/mcp
```

## Figma MCP Tools

Based on [Figma's documentation](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server), the MCP server provides:

- **Get file info** - Retrieve design file metadata
- **Export images** - Generate PNG/JPG exports of frames
- **Get design context** - Extract variables, components, layout data
- **Code generation** - Generate code from selected frames

## Current Implementation

Our [figmaMcp.ts](backend/src/services/figmaMcp.ts) implementation:

```typescript
export class FigmaMcpService {
  async fetchDesign(figmaUrl: string): Promise<FigmaDesignData> {
    // 1. Extract file ID from URL
    // 2. Call MCP tool: get_file_info
    // 3. Call MCP tool: export_image (PNG, 2x scale)
    // 4. Return image buffer for validation
  }
}

export class MockFigmaService {
  // Returns 1x1 PNG and simulated metadata
  // Used when MCP is not available
}
```

## Testing

Once MCP is working, test with:

```bash
curl -X POST http://localhost:3001/api/validate/figma \
  -H "Content-Type: application/json" \
  -d '{"figmaUrl": "https://www.figma.com/file/YOUR-FILE-ID/design-name"}'
```

The response metadata will show:
```json
{
  "metadata": {
    "figmaUrl": "...",
    "fileId": "...",
    "fileName": "...",
    "mockMode": false  // false means using real Figma MCP!
  }
}
```

## Fallback Behavior

Without MCP connection:
- ✅ **Figma URL tab still works** - Uses `MockFigmaService`
- ✅ **Returns validation results** - Uses mock data (70/100 score, 7 issues)
- ℹ️ **Mock indicator** - Frontend shows blue "Test Mode Active" alert

With MCP connection:
- 🎨 **Fetches real Figma designs** - Actual screenshots from your Figma files
- 🔍 **Analyzes real designs** - Gemini Vision (or mock) analyzes actual designs
- ✅ **Real validation results** - Accurate PatternFly compliance scores

## Next Steps

1. Enable Figma MCP server in Figma desktop app
2. Fix MCP SDK module resolution issue in `mcpClient.ts`
3. Test with real Figma URLs
4. Add Gemini API key for real AI analysis (currently using mock)

## Related Files

- [backend/src/services/figmaMcp.ts](backend/src/services/figmaMcp.ts) - Figma MCP service
- [backend/src/services/mcpClient.ts](backend/src/services/mcpClient.ts) - MCP client manager
- [backend/src/routes/validate.ts](backend/src/routes/validate.ts) - Validation endpoints
- [backend/.env](backend/.env) - Configuration
- [KNOWN_ISSUES.md](KNOWN_ISSUES.md) - MCP SDK module resolution issue
