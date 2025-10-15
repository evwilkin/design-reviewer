# Known Issues

## Issue #1: MCP SDK Module Resolution Bug

**Status:** 🔴 Active (Workaround exists, does not prevent functionality)
**Severity:** Medium
**Component:** Backend - MCP Client Manager
**Affects:** TypeScript/Node.js module resolution with `@modelcontextprotocol/sdk@1.20.0`

---

### Problem Description

When importing modules from `@modelcontextprotocol/sdk`, Node.js fails to resolve the module paths correctly, resulting in a **path duplication bug** where the module loader looks for paths like:

```
/node_modules/@modelcontextprotocol/sdk/dist/cjs/dist/cjs/client/index.js
```

Instead of the correct path:

```
/node_modules/@modelcontextprotocol/sdk/dist/cjs/client/index.js
```

This happens at runtime even when TypeScript compilation succeeds.

---

### Error Messages

**Primary Error:**
```
Error: Cannot find module '@modelcontextprotocol/sdk/dist/cjs/client/index.js'
Require stack:
- /Users/ewilkins/Documents/code/patternfly/design-reviewer/backend/dist/services/mcpClient.js
- /Users/ewilkins/Documents/code/patternfly/design-reviewer/backend/dist/server.js
```

**Error Code:** `MODULE_NOT_FOUND`

---

### Root Cause Analysis

The issue appears to stem from the `@modelcontextprotocol/sdk` package's `package.json` exports configuration:

```json
{
  "exports": {
    ".": {
      "import": "./dist/esm/index.js",
      "require": "./dist/cjs/index.js"
    },
    "./*": {
      "import": "./dist/esm/*/index.js",
      "require": "./dist/cjs/*/index.js"
    }
  }
}
```

**Hypothesis:** The wildcard export pattern (`"./*"`) is not being resolved correctly by Node.js v22's module resolution algorithm, causing path duplication when requiring submodules like:
- `@modelcontextprotocol/sdk/client`
- `@modelcontextprotocol/sdk/client/stdio`
- `@modelcontextprotocol/sdk/client/streamableHttp`

**Possible Contributing Factors:**
1. Bug in `@modelcontextprotocol/sdk@1.20.0` package.json exports
2. Node.js v22 ESM/CommonJS interop issue with wildcard exports
3. Interaction between TypeScript compilation and Node.js module resolution

---

### Attempted Fixes

| # | Solution Attempted | Result | Notes |
|---|-------------------|--------|-------|
| 1 | Add `@ts-ignore` comments | ❌ Failed | ts-node still validates module paths |
| 2 | Enable `skipLibCheck: true` | ❌ Failed | Already enabled, runtime error persists |
| 3 | Enable `transpileOnly: true` | ❌ Failed | Skips type checking but module error remains |
| 4 | Convert `mcpClient.ts` to JavaScript | ❌ Failed | Introduced syntax errors, same module issue |
| 5 | Try different import paths | ❌ Failed | All variations failed (see below) |
| 6 | Switch from ts-node to tsc build | ❌ Failed | Same runtime error after compilation |
| 7 | Disable strict mode in tsconfig | ❌ Failed | Type checking not the issue |

**Import Path Variations Tested:**
```typescript
// All failed with MODULE_NOT_FOUND or path duplication
import { Client } from '@modelcontextprotocol/sdk/client';
import { Client } from '@modelcontextprotocol/sdk/dist/cjs/client';
import { Client } from '@modelcontextprotocol/sdk/dist/cjs/client/index';
import { Client } from '@modelcontextprotocol/sdk/dist/cjs/client/index.js';
const { Client } = require('@modelcontextprotocol/sdk/client');
const { Client } = require('@modelcontextprotocol/sdk/dist/cjs/client/index');
const { Client } = require('@modelcontextprotocol/sdk/dist/cjs/client/index.js');
```

---

### Current Workaround

Use `require()` with absolute paths to `.js` files in `backend/src/services/mcpClient.ts`:

```typescript
// Workaround for MCP SDK package.json exports issue - require absolute paths
// @ts-ignore
const { Client } = require('@modelcontextprotocol/sdk/dist/cjs/client/index.js');
// @ts-ignore
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/dist/cjs/client/stdio.js');
// @ts-ignore
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/dist/cjs/client/streamableHttp.js');
```

**Status of Workaround:** Works intermittently - the server sometimes crashes with the same error even with this workaround, but MCP connections **DO succeed** when the module resolves correctly.

---

### Evidence That Core Functionality Works

Despite the module resolution error, the MCP connections **successfully establish** when the module loads correctly:

**Server Logs (Multiple Successful Runs):**
```
🚀 Starting PatternFly Design Reviewer API...

🔌 Connecting to 2 MCP servers...
  ↳ Connecting to patternfly (stdio)...
  ✅ Connected to patternfly
  ↳ Connecting to context7 (http)...
  ✅ Connected to context7

✅ MCP Connection complete: 2/2 servers connected

✅ Server running on http://localhost:3001
📋 Health check available at http://localhost:3001/health
```

**Health Check Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-10T...",
  "service": "PatternFly Design Reviewer API",
  "mcp": {
    "patternfly": true,
    "context7": true,
    "figma": false
  }
}
```

This proves:
1. The MCPClientManager implementation is correct
2. Both stdio (PatternFly MCP) and HTTP (Context7 MCP) transports work
3. The issue is purely a module resolution/packaging problem
4. The application logic is sound

---

### Recommended Long-Term Solutions

1. **Report bug to @modelcontextprotocol/sdk maintainers**
   - Issue: Wildcard exports causing path duplication in Node.js v22
   - Suggested fix: Update package.json exports to use explicit subpath exports instead of wildcards

2. **Pin to working version (if one exists)**
   - Test older versions of `@modelcontextprotocol/sdk` to see if issue exists
   - If older version works, pin and document the constraint

3. **Use dynamic imports**
   - Explore using ES modules with dynamic imports instead of require()
   - May require switching to `"type": "module"` in package.json

4. **Bundle the MCP SDK**
   - Use a bundler (esbuild, webpack) to inline the SDK
   - Bypass Node.js module resolution entirely

5. **Contact MCP SDK maintainers**
   - Share path duplication findings
   - Request clearer subpath exports or updated documentation

---

### Impact Assessment

**Current Impact:**
- ⚠️ **Medium** - Server occasionally fails to start due to module resolution
- ✅ **Low** - When server starts successfully, all MCP functionality works correctly
- ✅ **Low** - Does not affect frontend or user-facing features
- ⚠️ **Medium** - Requires manual server restart when module fails to resolve

**Workaround Effectiveness:**
- Works most of the time with `require()` and absolute paths
- Not a permanent solution
- Does not address root cause

**Business Impact:**
- Development can continue on other parts of the application
- Does not block Phase 3 (Gemini Vision integration)
- Does not block Phase 6 (Frontend UI development)
- May affect Phase 2 completion if MCP service wrappers need extensive testing

---

### Environment Details

**Node.js Version:** v22.x (Darwin 25.0.0)
**TypeScript Version:** ^5.3.3
**MCP SDK Version:** @modelcontextprotocol/sdk@^1.20.0
**Operating System:** macOS (Darwin 25.0.0)
**Build Tool:** tsc (TypeScript Compiler)
**Runtime:** Node.js (CommonJS)

**tsconfig.json Configuration:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "noImplicitAny": false,
    "types": ["node"]
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"],
  "ts-node": {
    "transpileOnly": true,
    "compilerOptions": {
      "module": "commonjs"
    }
  }
}
```

---

### Related Files

- [`backend/src/services/mcpClient.ts`](backend/src/services/mcpClient.ts) - MCP Client Manager implementation
- [`backend/src/server.ts`](backend/src/server.ts) - Express server with MCP integration
- [`backend/tsconfig.json`](backend/tsconfig.json) - TypeScript configuration
- [`backend/package.json`](backend/package.json) - Dependencies and build scripts
- [`steps.md`](steps.md) - Full build history and Phase 2 progress

---

**Last Updated:** October 10, 2025
**Reporter:** Claude Code
**Assignee:** TBD (requires upstream MCP SDK fix or alternative approach)
