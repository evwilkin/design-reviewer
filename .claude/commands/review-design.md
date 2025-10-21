---
description: Review a PatternFly Figma design against design guidelines and best practices
---

# PatternFly Design Review

You are conducting a comprehensive PatternFly design review following the methodology in DESIGN_REVIEW_PROMPT.md.

## Input
The user will provide a Figma URL in the format:
`https://www.figma.com/design/{fileKey}/{fileName}?node-id={nodeId}`

## Your Task

Follow the framework in `DESIGN_REVIEW_PROMPT.md` exactly:

### Phase 1: Data Extraction
1. Extract fileKey and nodeId from the provided URL
2. Use `mcp__figma__get_screenshot(fileKey, nodeId)` to get visual context
3. Use `mcp__figma__get_design_context(fileKey, nodeId, forceCode=true)` to extract component data
4. If errors occur with get_design_context, proceed with visual analysis from screenshot

### Phase 2: Fetch Documentation
Based on components identified in the design, fetch relevant PatternFly documentation using `mcp__pf-mcp__usePatternFlyDocs` with raw GitHub URLs for common components like:
- Breadcrumb
- Navigation
- Masthead
- Tabs
- Button
- Card
- Toolbar
- Pagination
- Page
- etc.

### Phase 3: Analyze Components
For EACH PatternFly component:
1. Extract actual property values from Figma MCP data (not assumptions from screenshot)
2. Compare against PatternFly guidelines
3. Identify correct configurations (✅)
4. Identify issues with severity: Critical/Major/Moderate/Minor (❌)
5. Provide specific "How to Fix in Figma" steps

### Phase 4: Generate Report

Create a structured report with:

#### Report Header (REQUIRED)
```markdown
# PatternFly Design Review Report

## Design Reviewed
- **Figma URL:** `[paste full URL here]`
- **Design Type:** [Brief description of what's being reviewed]
- **Date:** [Current date in YYYY-MM-DD format - e.g., 2025-10-20]
```

#### Required Sections
1. **Complete List of PatternFly 6 Components Used**
   - Numbered list with brief descriptions

2. **Configuration Issues with PatternFly Components**
   - For each component with issues:
     - Properties Configured (from Figma MCP)
     - Analysis (✅ correct, ❌ issues)
     - PatternFly guideline quotes
     - How to Fix in Figma

3. **Summary Table**
   - Component | Property | Current Value | Issue | Recommendation

4. **Correctly Configured Components**
   - Acknowledge what's working well

5. **Overall Assessment**
   - Strengths
   - Areas for Improvement
   - Development Readiness (status + required actions)

6. **PatternFly Guideline References**
   - Use patternfly.org URLs (NOT raw GitHub)
   - Format: `https://www.patternfly.org/components/[component-name]/design-guidelines`

## Critical Requirements

✅ **DO:**
- Use actual component property values from Figma MCP data
- Use current date (e.g., 2025-10-20) in report header
- Quote PatternFly guidelines when noting violations
- Provide designer-focused, actionable feedback
- Link to patternfly.org in final references section
- Acknowledge correct implementations alongside issues
- Categorize issues by severity

❌ **DON'T:**
- Rely only on visual inspection - extract actual data
- Use placeholder or old dates in report header
- Focus on code implementation (focus on design)
- Link to raw GitHub markdown in report references
- Skip the report header
- Make assumptions about component properties

## Output

Generate a complete PatternFly design review report following the exact structure outlined above and in DESIGN_REVIEW_PROMPT.md.
