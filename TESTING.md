# Testing the PatternFly Design Reviewer

## Current Status

✅ **Backend API**: Running on http://localhost:3001
✅ **Frontend**: Running on http://localhost:5173
⚠️ **Note**: Backend running without MCP connections for testing (MCP SDK issue documented in KNOWN_ISSUES.md)

---

## What's Available to Test

### 1. Backend API Endpoints

#### Health Check
```bash
curl http://localhost:3001/health
```

**Expected Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-10-14T...",
  "service": "PatternFly Design Reviewer API",
  "note": "Running without MCP (for testing)"
}
```

#### API Documentation
```bash
curl http://localhost:3001/api/validate/info
```

**Returns:** Complete API documentation including parameters, response format, validation categories, and severity levels.

#### Design Validation (Requires Gemini API Key)

**⚠️ Prerequisites:**
- Set `GOOGLE_GEMINI_API_KEY` in `backend/.env`
- Have a screenshot/design image ready to test

**Test with cURL:**
```bash
# Replace /path/to/design.png with an actual image file
curl -X POST http://localhost:3001/api/validate \
  -F "screenshot=@/path/to/design.png"
```

**Test with a simple test image:**
```bash
# Create a test image first (macOS)
screencapture -i ~/Desktop/test-design.png

# Then validate it
curl -X POST http://localhost:3001/api/validate \
  -F "screenshot=@~/Desktop/test-design.png" \
  | jq '.'  # Pretty print JSON (if jq is installed)
```

**Expected Response:**
```json
{
  "success": true,
  "result": {
    "summary": {
      "overallScore": 85,
      "totalIssues": 5,
      "issuesByCategory": {
        "components": 2,
        "layout": 1,
        "colors": 1,
        "typography": 1,
        "accessibility": 0
      },
      "issuesBySeverity": {
        "error": 0,
        "warning": 3,
        "info": 2
      }
    },
    "positives": [
      {
        "category": "components",
        "message": "Great! 3 PatternFly components were detected...",
        "docLink": "https://www.patternfly.org/..."
      }
    ],
    "issues": [
      {
        "category": "components",
        "severity": "warning",
        "message": "Component \"...\" does not appear to use a PatternFly component...",
        "docLink": "https://www.patternfly.org/...",
        "location": "..."
      }
    ]
  },
  "metadata": {
    "filename": "test-design.png",
    "size": 123456,
    "mimetype": "image/png",
    "timestamp": "2025-10-14T..."
  }
}
```

---

### 2. Frontend (Basic)

**Open in browser:** http://localhost:5173

**What you'll see:**
- PatternFly Design Reviewer title
- Description text
- Green success alert showing backend connection
- Card placeholder for upload interface

**Current State:**
- ✅ Frontend renders with PatternFly components
- ✅ Health check shows backend is connected
- ⏸️ Upload interface (Phase 6) - Not yet implemented

---

## Testing Workflow

### Option 1: Test Backend API Directly (Recommended for now)

Since the frontend upload UI (Phase 6) isn't built yet, the best way to test is via API:

1. **Prepare a test screenshot**
   - Take a screenshot of any UI/design
   - Save it as PNG or JPEG
   - Ideally, use a PatternFly-based design for best results

2. **Set Gemini API key** (if you have one)
   ```bash
   # Edit backend/.env
   GOOGLE_GEMINI_API_KEY=your_api_key_here
   ```

3. **Test the validation endpoint**
   ```bash
   curl -X POST http://localhost:3001/api/validate \
     -F "screenshot=@/path/to/your/design.png"
   ```

4. **Review the results**
   - Overall score (0-100)
   - Issues by category (components, layout, colors, typography, accessibility)
   - Issues by severity (error, warning, info)
   - Positive feedback
   - Links to PatternFly documentation

### Option 2: Test with Postman/Insomnia

1. Create a new POST request to `http://localhost:3001/api/validate`
2. Set body type to `form-data`
3. Add a field named `screenshot` with type `File`
4. Select an image file
5. Send request
6. View formatted JSON response

### Option 3: Test with JavaScript in Browser Console

```javascript
// Open http://localhost:5173 in your browser
// Open DevTools console and paste:

const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = 'image/*';
fileInput.onchange = async (e) => {
  const file = e.target.files[0];
  const formData = new FormData();
  formData.append('screenshot', file);

  const response = await fetch('http://localhost:3001/api/validate', {
    method: 'POST',
    body: formData
  });

  const result = await response.json();
  console.log('Validation Result:', result);
};
fileInput.click();
```

---

## What Gets Validated

The validation engine analyzes your design across **5 categories**:

### 1. Components
- Identifies UI components (buttons, inputs, cards, tables, etc.)
- Checks if they match PatternFly component patterns
- Suggests PatternFly alternatives for non-standard components
- **40+ PatternFly components** in the database

### 2. Layout & Spacing
- Validates spacing against PatternFly spacer tokens (8px base system)
- Checks alignment and grid usage
- Recommends proper spacer tokens: xs (4px), sm (8px), md (16px), lg (24px), xl (32px)

### 3. Colors
- Compares colors against PatternFly color palette
- Finds closest PatternFly color using Euclidean distance
- Suggests semantic colors (primary, success, warning, danger, info)
- Links to color tokens

### 4. Typography
- Validates font families (Red Hat Display, Red Hat Text, RedHatMono)
- Checks typographic hierarchy (h1 > h2 > h3, etc.)
- Recommends type scale (8 sizes: 4xl → xs)

### 5. Accessibility
- Validates WCAG 2.1 compliance
- Checks contrast ratios (AA: 4.5:1, AAA: 7:1)
- Validates form labeling
- Checks keyboard navigation and ARIA usage

---

## Severity Levels

**Error** ⛔ - Critical issues (accessibility violations, missing elements)
**Warning** ⚠️ - Best practice violations, non-PatternFly usage
**Info** ℹ️ - Suggestions and observations

---

## Scoring System

- **Start at 100 points**
- **Errors**: -10 points each
- **Warnings**: -5 points each
- **Info**: -2 points each
- **Minimum score**: 0

---

## Known Limitations

1. **Gemini API Key Required**: You need a Google Gemini API key to test validation
   - Get one at: https://ai.google.dev/
   - Add to `backend/.env` as `GOOGLE_GEMINI_API_KEY`

2. **MCP Connections Disabled**: Running without MCP servers for now
   - See KNOWN_ISSUES.md for details
   - Doesn't affect validation functionality

3. **Frontend Upload UI Not Built**: Phase 6 (next phase)
   - Currently testing via API only
   - Full UI coming next

4. **Figma Integration Not Implemented**: Future feature
   - Currently only supports screenshots
   - Figma URL validation planned for later

---

## Troubleshooting

### Backend not responding
```bash
# Check if backend is running
curl http://localhost:3001/health

# If not, restart:
cd backend
node dist/server-no-mcp.js
```

### Frontend not loading
```bash
# Check if frontend is running
# Open http://localhost:5173 in browser

# If not, restart:
cd frontend
npm run dev
```

### "API key not configured" error
```bash
# Make sure GOOGLE_GEMINI_API_KEY is set in backend/.env
echo "GOOGLE_GEMINI_API_KEY=your_key_here" >> backend/.env

# Restart backend
```

### File upload fails
- Check file size (max 10MB)
- Ensure file is an image (PNG, JPEG, etc.)
- Check CORS settings if testing from different origin

---

## Next Steps (Phase 6)

The next phase will build the frontend upload UI, which will include:
- Drag-and-drop file upload component
- File preview
- Upload progress indicator
- Results dashboard displaying validation results
- PatternFly components for beautiful UI

**After Phase 6**, you'll be able to test the complete flow from the browser without using cURL or Postman.

---

## Quick Start Testing Script

```bash
#!/bin/bash
# Save as test-validation.sh

echo "🧪 Testing PatternFly Design Reviewer"
echo ""

# Test 1: Health Check
echo "1️⃣ Testing health endpoint..."
curl -s http://localhost:3001/health | jq '.'
echo ""

# Test 2: API Info
echo "2️⃣ Testing API info..."
curl -s http://localhost:3001/api/validate/info | jq '.endpoint, .validationCategories'
echo ""

# Test 3: Validation (requires image file)
if [ -f "$1" ]; then
  echo "3️⃣ Testing validation with: $1"
  curl -s -X POST http://localhost:3001/api/validate \
    -F "screenshot=@$1" | jq '.success, .result.summary'
else
  echo "3️⃣ Skipping validation test (no image provided)"
  echo "   Usage: ./test-validation.sh /path/to/image.png"
fi

echo ""
echo "✅ Testing complete!"
```

**Usage:**
```bash
chmod +x test-validation.sh
./test-validation.sh ~/Desktop/my-design.png
```
