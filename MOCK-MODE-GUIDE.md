# Mock Mode Guide

## Testing Without a Gemini API Key

The PatternFly Design Reviewer now includes **Mock Mode** that lets you test the entire application without a Google Gemini API key!

## How It Works

When `GOOGLE_GEMINI_API_KEY` is **not set** in `backend/.env`, the app automatically switches to Mock Mode:

1. **Upload a screenshot** (any image file)
2. **Click "Validate Design"**
3. **Get realistic mock validation results** including:
   - Overall score (0-100)
   - Positive feedback
   - Issues across all 5 categories
   - Links to PatternFly documentation

## What You'll See

### Mock Data Includes:
- ✅ **4 Components** detected (Button, Card, Input, Navigation)
- ✅ **Positive feedback** for PatternFly usage
- ⚠️ **Warnings** for non-PatternFly components
- ❌ **Errors** for accessibility issues
- ℹ️ **Info** suggestions for improvements

### Visual Indicator:
A blue **"Test Mode Active"** alert appears at the top of results:
> You're viewing mock validation data. To get real AI-powered analysis, add your Google Gemini API key to backend/.env

## Try It Now!

1. **Make sure backend is running**:
   ```bash
   cd backend
   node dist/server-no-mcp.js
   ```

2. **Open the app**: http://localhost:5173

3. **Upload any image** (screenshot, photo, anything!)

4. **Click "Validate Design"**

5. **See mock results** after ~2 seconds

## Server Logs in Mock Mode

When you upload a file, you'll see in the backend console:
```
📸 Received validation request
   File: Screenshot 2025-10-03 at 4.26.29 PM.png
   Size: 123.45 KB
   Type: image/png

⚠️  GOOGLE_GEMINI_API_KEY not found - using mock data for testing

🔍 Analyzing screenshot with Mock Data...
🧪 MOCK MODE: Using simulated Gemini Vision analysis
   Received buffer image
   MIME type: image/png
✅ Mock Data analysis complete

🔍 Running validation engine...
  ↳ Validating components...
    Found 3 component issues
  ↳ Validating layout and spacing...
    Found 0 layout issues
  ↳ Validating colors...
    Found 1 color issues
  ↳ Validating typography...
    Found 0 typography issues
  ↳ Validating accessibility...
    Found 2 accessibility issues

✅ Validation complete: 6 total issues found
   Overall score: 70/100
```

## Mock Data Details

The mock service returns realistic data:

**Components:**
- ✅ Primary Button (PatternFly)
- ✅ Data Card (PatternFly)
- ⚠️ Search Input (Custom - not PatternFly)
- ✅ Main Navigation (PatternFly)

**Layout:**
- ✅ Using spacer tokens
- ✅ Properly aligned
- ✅ Using grid system

**Colors:**
- ✅ Primary color (#0066CC)
- ⚠️ Custom color (#FF5733)
- ✅ Success color (#3E8635)

**Typography:**
- ✅ Red Hat Display (headings)
- ✅ Red Hat Text (body)
- ✅ Proper hierarchy

**Accessibility:**
- ⚠️ Contrast issue with custom color
- ⚠️ Missing aria-label on search input

**Expected Score: ~70/100** (varies slightly based on validation logic)

## Switching to Real API

When you're ready to use real AI analysis:

1. **Get a Gemini API key**: https://ai.google.dev/

2. **Add to backend/.env**:
   ```env
   GOOGLE_GEMINI_API_KEY=your_actual_api_key_here
   ```

3. **Restart backend**:
   ```bash
   cd backend
   npm run build
   node dist/server-no-mcp.js
   ```

4. **Upload a design** - Real AI analysis will happen automatically!

5. **No "Test Mode" alert** will appear in results

## Benefits of Mock Mode

- ✅ **Test the full UI flow** without API costs
- ✅ **See realistic validation results** instantly
- ✅ **Develop frontend features** without waiting for API
- ✅ **Demo the app** to stakeholders
- ✅ **Understand the output format** before real analysis
- ✅ **No API key required** for initial testing

## File Upload Still Works!

The file upload is **fully functional** in mock mode:
- ✅ File validation (type, size)
- ✅ Error handling
- ✅ Loading states
- ✅ All UI interactions work

The only difference is the analysis uses mock data instead of calling Gemini Vision API.

## Need Help?

- See [README.md](README.md) for full setup instructions
- See [TESTING.md](TESTING.md) for testing guide
- See [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for known limitations
