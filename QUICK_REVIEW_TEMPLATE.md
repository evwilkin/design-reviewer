# Quick PatternFly Design Review Template

Use this template for rapid design reviews. For comprehensive guidelines, see DESIGN_REVIEW_PROMPT.md.

---

## Input Required
- Figma URL with fileKey and nodeId
- Design context (what type of view: catalog, form, dashboard, etc.)

---

## Review Prompt

```
Evaluate this PatternFly design against design guidelines and best practices:
[FIGMA_URL]

Requirements:
1. Extract component data using Figma MCP (get_screenshot, get_design_context with forceCode=true)
2. Fetch relevant PatternFly documentation for identified components
3. List all PatternFly components used
4. For each component, analyze:
   - Extract actual property values from Figma data
   - Compare against PatternFly guidelines
   - Identify correct configurations (✅)
   - Identify issues with severity (❌ Critical/Major/Moderate/Minor)
   - Provide specific fixes for designers
5. Create summary table of issues
6. Focus on design decisions, not code implementation

Report Structure:
- Complete Component List
- Detailed Component Analysis (properties from Figma MCP)
- Configuration Issues Summary Table
- Correctly Configured Components
- Overall Assessment

Use actual values from Figma (not assumptions from screenshot).
Cite PatternFly guidelines when noting violations.
Provide actionable designer-focused recommendations.
```

---

## Quick Analysis Checklist

### Data Extraction
- [ ] Screenshot captured
- [ ] Design context extracted with forceCode=true
- [ ] Component properties extracted from CodeConnectSnippet elements
- [ ] PatternFly docs fetched for relevant components

### Component Analysis
- [ ] All PatternFly components identified and listed
- [ ] Properties extracted for each component
- [ ] Placeholder text identified (exact values from Figma)
- [ ] Configurations compared to guidelines
- [ ] Child components analyzed

### Issue Identification
- [ ] Placeholder content flagged
- [ ] Property conflicts noted
- [ ] Missing elements identified
- [ ] Inconsistent patterns called out
- [ ] Severity assigned (Critical/Major/Moderate/Minor)

### Report Quality
- [ ] Report header includes current date (YYYY-MM-DD format)
- [ ] Uses actual Figma data, not assumptions
- [ ] PatternFly guidelines cited
- [ ] Designer-focused (not code-focused)
- [ ] Actionable recommendations provided
- [ ] Correct implementations acknowledged
- [ ] Summary table included
- [ ] PatternFly references use patternfly.org URLs (not raw GitHub)

---

## Common Component Checks

### Breadcrumb
- Text values (actual from Figma)
- Breadcrumb type vs. item types
- Meaningful hierarchy

### Navigation
- Nav item labels (actual values)
- Type (Main/Secondary)
- Overflow configuration
- Selected state

### Masthead
- Utility items order
- Toggle configurations
- Navigation type alignment

### Cards
- Selection affordances
- Header configuration
- Label usage

### Tabs
- Tab text (actual values)
- Type (Default/Boxed)
- Selected/Disabled states

### Toolbar
- Item order (bulk selector → filters → actions → pagination)
- Pagination vs item count
- Overflow menu

### Page
- Title and description (actual text)
- Section organization
- Button labels (actual text)

---

## Issue Severity Guide

**Critical:** Wrong component, broken patterns, major usability issues
**Major:** Missing key elements, incorrect variants, improper placement
**Moderate:** Missing labels, inconsistent organization, spacing issues
**Minor:** Enhancement opportunities, color variants, icons

---

## Output Format

```markdown
# PatternFly Design Review Report

## Design Reviewed
- **Figma URL:** `[full Figma URL]`
- **Design Type:** [Brief description]
- **Date:** [Current date in YYYY-MM-DD format]

---

## Complete List of PatternFly Components Used
[Numbered list with brief descriptions]

## Configuration Issues with PatternFly Components

### 1. [Component Name] (Severity)

**Properties Configured:**
```
property: value
```

**Analysis:**
❌ **Issue:** [Description]
**Current Value:** [From Figma MCP]
**Guideline:** [Quote from PatternFly]
**How to Fix:** [Specific steps]

## Summary Table
| Component | Property | Current Value | Issue | Recommendation |

## Correctly Configured Components
[List what's working well]

## Overall Assessment
[Context and readiness for handoff]

---

## PatternFly Guideline References

- **[Component] Design Guidelines:** https://www.patternfly.org/components/[component-name]/design-guidelines
- **[Component] Accessibility:** https://www.patternfly.org/components/[component-name]/accessibility

**Note:** Use patternfly.org URLs, NOT raw GitHub markdown URLs
```
