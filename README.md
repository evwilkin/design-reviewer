# PatternFly Design Reviewer

A tool that helps designers validate their designs against PatternFly design system rules, recommendations, and best practices using AI-powered analysis.

## ✨ Features

- 📸 **Upload screenshots** for instant AI-powered analysis
- 🤖 **Google Gemini Vision** analyzes designs across 5 key categories
- ✅ **Validation engine** with 40+ PatternFly components mapped
- 📊 **Scoring system** (0-100) based on design system adherence
- 💚 **Positive feedback** highlighting what's done well
- 🔗 **Direct links** to PatternFly documentation for every issue
- 🎨 **Beautiful UI** built entirely with PatternFly components

## 🎯 What Gets Validated

The validation engine analyzes designs across **5 categories**:

1. **Components** - Identifies 40+ PatternFly components and suggests alternatives
2. **Layout & Spacing** - Validates spacing tokens, alignment, and grid usage
3. **Colors** - Matches colors to PatternFly palette and semantic tokens
4. **Typography** - Checks font families (Red Hat) and hierarchy
5. **Accessibility** - WCAG 2.1 compliance, contrast ratios, labeling, ARIA

**Severity Levels:**
- ⛔ **Error** - Critical issues (accessibility violations)
- ⚠️ **Warning** - Best practice violations
- ℹ️ **Info** - Suggestions and observations

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Google Gemini API key** ([Get one here](https://ai.google.dev/))

### 1. Installation

```bash
# Clone the repository (or download)
cd design-reviewer

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configuration

Create environment files with your API keys:

**`backend/.env`:**
```env
PORT=3001
FRONTEND_URL=http://localhost:5173
GOOGLE_GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development

# Optional MCP servers (not required for basic functionality)
PATTERNFLY_MCP_COMMAND=npx
PATTERNFLY_MCP_ARGS=-y @jephilli-patternfly-docs/mcp@latest
CONTEXT7_MCP_URL=https://mcp.context7.com/mcp
```

**`frontend/.env`:**
```env
VITE_API_URL=http://localhost:3001
```

### 3. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run build
node dist/server-no-mcp.js
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Open in browser:** http://localhost:5173

## 📖 How to Use

1. **Upload a Design Screenshot**
   - Drag and drop or browse for an image file
   - Supports PNG, JPEG, GIF, WebP (max 10MB)
   - Best results with clear, high-resolution screenshots

2. **Click "Validate Design"**
   - AI analysis takes 10-30 seconds
   - Gemini Vision identifies components, colors, spacing, typography

3. **Review Results**
   - Overall score (0-100)
   - Positive feedback (what's done well)
   - Issues grouped by severity (Errors → Warnings → Info)
   - Each issue links to PatternFly documentation

4. **Validate Another Design**
   - Click the button to return to upload screen

## 🏗️ Project Structure

```
design-reviewer/
├── frontend/               # React + Vite + PatternFly
│   ├── src/
│   │   ├── components/
│   │   │   ├── DesignUploader.tsx      # File upload UI
│   │   │   └── ValidationResults.tsx   # Results display
│   │   ├── services/
│   │   │   └── api.ts                  # API client
│   │   └── App.tsx                     # Main app
│   └── package.json
│
├── backend/                # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── routes/
│   │   │   └── validate.ts             # API endpoints
│   │   ├── services/
│   │   │   ├── geminiVision.ts         # Google Gemini integration
│   │   │   ├── validationEngine.ts     # Orchestrates validators
│   │   │   └── validators/             # 5 category validators
│   │   │       ├── componentValidator.ts
│   │   │       ├── layoutValidator.ts
│   │   │       ├── colorValidator.ts
│   │   │       ├── typographyValidator.ts
│   │   │       └── accessibilityValidator.ts
│   │   ├── types/
│   │   │   └── index.ts                # Shared types
│   │   └── server.ts                   # Express server
│   └── package.json
│
├── README.md               # This file
├── TESTING.md             # Testing guide
├── KNOWN_ISSUES.md        # Known issues and workarounds
└── steps.md               # Complete build history
```

## 🔧 Development

### Backend API Endpoints

**POST /api/validate**
- Accepts multipart form data with `screenshot` file
- Returns validation results with score, issues, and positives

**GET /api/validate/info**
- Returns API documentation

**GET /health**
- Health check endpoint

### Key Technologies

**Frontend:**
- React 18
- TypeScript
- Vite
- PatternFly React v6
- PatternFly React Icons

**Backend:**
- Node.js 20+
- Express
- TypeScript
- Google Generative AI SDK (Gemini 1.5 Pro)
- Multer (file uploads)

**AI & Analysis:**
- Google Gemini Vision 1.5 Pro
- Custom prompt engineering for PatternFly analysis
- 5 specialized validators
- 40+ PatternFly components mapped

## 📊 Validation Details

### Component Validator
- Identifies UI components (buttons, inputs, cards, tables, etc.)
- Matches against 40+ PatternFly components
- Suggests PatternFly alternatives for non-standard components
- Links to specific component documentation

### Layout Validator
- Validates spacing against PatternFly spacer tokens (8px base)
- Checks: xs (4px), sm (8px), md (16px), lg (24px), xl (32px)
- Verifies alignment and grid usage
- Recommends proper spacer tokens

### Color Validator
- Matches colors to PatternFly palette using Euclidean distance
- Validates semantic colors (primary, success, warning, danger, info)
- Suggests closest PatternFly color tokens
- Links to color documentation

### Typography Validator
- Validates Red Hat font families (Display, Text, Mono)
- Checks typographic hierarchy (h1 > h2 > h3)
- Maps type scale (8 sizes: 4xl → xs)
- Recommends proper heading levels

### Accessibility Validator
- Validates WCAG 2.1 standards (AA and AAA)
- Checks contrast ratios (4.5:1 normal, 3:1 large text)
- Validates form labeling
- Checks keyboard navigation and ARIA usage

## 🎨 Scoring System

- **Start at 100 points**
- **Errors**: -10 points each (critical issues)
- **Warnings**: -5 points each (best practices)
- **Info**: -2 points each (suggestions)
- **Minimum score**: 0

**Score Ranges:**
- 🟢 **80-100**: Excellent (green)
- 🟡 **60-79**: Good (yellow)
- 🔴 **0-59**: Needs improvement (red)

## 🧪 Testing

See [TESTING.md](TESTING.md) for complete testing instructions.

**Quick Test:**
```bash
# Test health endpoint
curl http://localhost:3001/health

# Test validation with a screenshot
curl -X POST http://localhost:3001/api/validate \
  -F "screenshot=@/path/to/design.png"
```

## ✅ Development Status

**Phase 1: ✅ Complete** - Project foundation
**Phase 2: ⚠️ In Progress** - MCP integration (optional, not required for core functionality)
**Phase 3: ✅ Complete** - Google Gemini Vision integration
**Phase 4: ✅ Complete** - Validation engine with 5 validators
**Phase 5: ✅ Complete** - API endpoints
**Phase 6: ✅ Complete** - Upload UI
**Phase 7: ✅ Complete** - Results dashboard
**Phase 8: ✅ Complete** - Polish and testing

The application is **fully functional** for screenshot validation!

## 🐛 Known Issues

See [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for details.

**Main Issue:** MCP SDK module resolution bug
- **Impact**: Medium - Backend needs to run without MCP connections
- **Workaround**: Use `server-no-mcp.js` instead of `server.ts`
- **Status**: Does not affect core validation functionality

## 📝 Build History

See [steps.md](steps.md) for complete development history and implementation details.

## 🤝 Contributing

This project was built as a demonstration of:
- AI-powered design analysis with Google Gemini Vision
- PatternFly component ecosystem
- Full-stack TypeScript development
- Comprehensive validation systems

Feel free to explore, learn, and adapt!

## 📄 License

ISC

## 🙏 Acknowledgments

- **PatternFly** - Open source design system
- **Google Gemini** - AI vision capabilities
- **Anthropic Claude** - Development assistance
- **Red Hat** - PatternFly fonts and design tokens
