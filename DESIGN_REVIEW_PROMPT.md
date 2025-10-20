# PatternFly Design Review Framework

## Purpose
This framework provides comprehensive instructions for evaluating Figma designs against PatternFly design guidelines and best practices. The analysis should be detailed, accurate, and actionable for designers before handoff to development.

---

## Review Process

### Phase 1: Data Extraction
Use Figma MCP tools to extract accurate component data rather than relying solely on screenshots.

**Required Steps:**
1. Get screenshot of the design using `mcp__figma__get_screenshot`
2. Get design context (component structure) using `mcp__figma__get_design_context` with `forceCode=true`
3. Fetch relevant PatternFly documentation using `mcp__pf-mcp__usePatternFlyDocs` for components identified in the design

**Do NOT:**
- Rely on visual inspection alone
- Guess at component properties
- Make assumptions about text content that can be extracted from Figma data

---

### Phase 2: Component Identification

**Create a complete inventory of PatternFly components used:**

List format:
```
1. **ComponentName** - Brief description of usage
2. **ComponentName** - Brief description of usage
...
```

Include ALL components from the PatternFly design kit, including:
- Primary components (Cards, Tables, Forms, etc.)
- Layout components (Page, Masthead, Navigation, etc.)
- Helper components (Icons, Dividers, Spacers, etc.)
- Form components (Buttons, Inputs, Checkboxes, etc.)

---

### Phase 3: Component Property Analysis

For EACH component, extract and analyze:

**Component Template:**
```markdown
## [Component Name]

### Properties Configured:
```
property1: value
property2: value
property3: value
```

### Child Components (if applicable):
- **ChildComponent**: `property="value"` `property2="value"`

### Analysis:
[Evaluation against PatternFly guidelines]

✅ **Correct Configuration:**
- List what's correct and why

❌ **Issues Found:**
- Issue description
- Why it's wrong (cite guideline)
- Severity: Critical/Major/Moderate/Minor

**How to Fix in Figma:**
[Specific, actionable steps to fix]
```

---

### Phase 4: Guideline Comparison

**For each component, check against PatternFly guidelines:**

1. **Component Selection**
   - Is the correct component type used for the use case?
   - Are there more appropriate alternatives?

2. **Property Configuration**
   - Are properties set appropriately?
   - Are there conflicting property values?
   - Are required properties present?

3. **Content & Labels**
   - Are placeholder texts still present?
   - Are labels meaningful and descriptive?
   - Is terminology consistent with PatternFly patterns?

4. **Visual Hierarchy**
   - Does component sizing follow guidelines?
   - Is spacing correct (check against design tokens)?
   - Are states properly configured (selected, disabled, hover)?

5. **Accessibility Considerations**
   - Are color contrasts appropriate?
   - Are required labels present?
   - Are interactive elements properly indicated?

6. **Responsive Behavior**
   - Are overflow behaviors configured?
   - Are mobile/tablet variants considered?
   - Are breakpoints appropriate?

---

## Analysis Criteria

### Issue Severity Levels

**Critical:**
- Violates core PatternFly pattern
- Creates significant usability problems
- Requires major restructuring
- Examples: Wrong component type, broken navigation hierarchy, missing required elements

**Major:**
- Misses important pattern recommendations
- Impacts user experience
- Requires notable changes
- Examples: Missing selection affordances, incorrect component variants, improper placement

**Moderate:**
- Deviates from best practices
- Reduces clarity or consistency
- Requires minor restructuring
- Examples: Missing group labels, inconsistent organization, suboptimal spacing

**Minor:**
- Enhancement opportunities
- Consistency improvements
- Optional optimizations
- Examples: Could use color variants, could add icons, could improve labels

---

## Report Structure

### Required Sections:

#### 1. Complete Component List
List all PatternFly components identified in the design.

#### 2. Detailed Component Analysis
For each component with issues:
- Extract actual properties from Figma MCP data
- Compare to PatternFly guidelines
- Identify what's correct
- Identify what needs fixing
- Provide specific remediation steps

#### 3. Summary Table
Create a table with:
- Component name
- Property/aspect
- Current value (from Figma data)
- Issue description
- Recommendation

#### 4. Correctly Configured Components
Acknowledge what's done well to provide balanced feedback.

#### 5. Overall Assessment
Provide context on:
- Overall adherence to PatternFly
- Main categories of issues
- Readiness for development handoff

---

## Report Format Guidelines

### Report Header

Every report must begin with:
```markdown
## Design Reviewed
- **Figma URL:** `[full Figma URL]`
- **Design Type:** [Brief description of design type]
- **Date:** [Current date in YYYY-MM-DD format]
```

**Important:**
- Use the actual current date (e.g., 2025-10-20), not a placeholder or old date
- Design Type should briefly describe what's being reviewed (e.g., "Desktop Page with Horizontal Navigation", "Catalog View", "Form with Validation")

### Tone & Audience
- **Audience:** Designers (not developers)
- **Focus:** Visual design decisions, not code implementation
- **Tone:** Constructive, specific, actionable
- **Avoid:** Code snippets (unless illustrating component properties)

### Content Requirements
- Use actual data from Figma MCP (text values, property settings)
- Quote PatternFly guidelines when citing violations
- Provide visual context with emoji indicators (✅ ❌ ℹ️ ⚠️)
- Include specific property values in code blocks for clarity
- Reference design token names when discussing spacing/sizing

### Formatting
- Use clear headings and subheadings
- Use tables for comparative data
- Use code blocks for component properties
- Use blockquotes for PatternFly guideline quotes
- Use bullet points for lists
- Use numbered lists for sequential steps

---

## Key Analysis Focus Areas

### Navigation Components
- Breadcrumb hierarchy and labels
- Navigation type appropriateness (vertical vs horizontal)
- Navigation item labels and states
- Overflow behavior

### Page Layout
- Masthead configuration
- Page section organization
- Header/footer usage
- Spacing and padding

### Data Display
- Card configurations
- Table structures
- List patterns
- Selection patterns

### Forms & Inputs
- Input types and labels
- Validation states
- Helper text
- Form organization

### Interactive Elements
- Button variants and labels
- Link usage
- Action placement
- State indicators

### Patterns
- Filter patterns
- Toolbar composition
- Pagination implementation
- Bulk selection
- Empty states

---

## Documentation References

### Fetching Documentation

Always fetch the appropriate PatternFly documentation using raw GitHub URLs:

**Component Guidelines:**
```
https://raw.githubusercontent.com/patternfly/patternfly-org/refs/heads/main/packages/documentation-site/patternfly-docs/content/design-guidelines/components/[component-name]/[component-name].md
```

**Accessibility Guidelines:**
```
https://raw.githubusercontent.com/patternfly/patternfly-org/refs/heads/main/packages/documentation-site/patternfly-docs/content/accessibility/[component-name]/[component-name].md
```

### Referencing in Report

**IMPORTANT:** In the final report, link to the user-friendly PatternFly website, NOT raw GitHub URLs.

**Format for report links:**
- **Design Guidelines:** `https://www.patternfly.org/components/[component-name]/design-guidelines`
- **Accessibility:** `https://www.patternfly.org/components/[component-name]/accessibility`

**Example Report Reference Section:**
```markdown
## PatternFly Guideline References

- **Tabs Design Guidelines:** https://www.patternfly.org/components/tabs/design-guidelines
- **Tabs Accessibility:** https://www.patternfly.org/components/tabs/accessibility
- **Breadcrumb Design Guidelines:** https://www.patternfly.org/components/breadcrumb/design-guidelines
- **Button Design Guidelines:** https://www.patternfly.org/components/button/design-guidelines
```

**Common Components to Reference:**
- Breadcrumb
- Card
- Toolbar
- Pagination
- Masthead
- Navigation
- Tabs
- Button
- Label
- Form components
- Search input
- Select
- Modal
- Alert
- etc.

---

## Quality Checklist

Before finalizing the report, verify:

- [ ] Report header includes current date in YYYY-MM-DD format
- [ ] Used Figma MCP to extract actual component data
- [ ] All PatternFly components identified and listed
- [ ] Each component analyzed for property configuration
- [ ] Issues categorized by severity
- [ ] PatternFly guidelines cited for violations
- [ ] Specific, actionable recommendations provided
- [ ] Correct implementations acknowledged
- [ ] Summary table includes actual values from Figma
- [ ] Report focuses on design decisions, not code
- [ ] Placeholder content identified and called out
- [ ] Consistent terminology throughout report
- [ ] PatternFly guideline references use patternfly.org URLs (not raw GitHub)

---

## Example Usage

When receiving a Figma URL for review:

1. **Extract the fileKey and nodeId from URL**
   - URL format: `https://www.figma.com/design/{fileKey}/{fileName}?node-id={nodeId}`
   - Example: `rxlWfeof9blmF1rZBCItoN` and `17:10064`

2. **Run Figma MCP tools**
   ```
   - mcp__figma__get_screenshot(fileKey, nodeId)
   - mcp__figma__get_design_context(fileKey, nodeId, forceCode=true)
   ```

3. **Identify components from CodeConnectSnippet elements**
   - Look for `<CodeConnectSnippet>` wrappers
   - Extract component names and properties
   - Note child components and their configurations

4. **Fetch PatternFly documentation**
   - Based on components identified
   - Use `mcp__pf-mcp__usePatternFlyDocs` with relevant URLs

5. **Analyze each component**
   - Compare Figma properties to guidelines
   - Document discrepancies
   - Provide recommendations

6. **Generate structured report**
   - Follow report structure above
   - Include all required sections
   - Use consistent formatting

---

## Common Issues to Watch For

### Placeholder Content
- "Section title" in breadcrumbs
- "Nav item" in navigation
- "Tab name" in tabs
- "Button" for button labels
- "Page title" and "Page description"
- Generic lorem ipsum text

### Configuration Conflicts
- Breadcrumb type vs. first item type mismatch
- Component variant doesn't match use case
- Missing required child components
- Incorrect property combinations

### Missing Elements
- Missing labels on form groups
- Missing selection checkboxes in catalog views
- Missing bulk selectors when needed
- Missing helper text or descriptions
- Missing icons where recommended

### Inconsistent Patterns
- Mixed labeling approaches
- Inconsistent spacing
- Mismatched component variants
- Items in wrong groups or categories

### Accessibility Concerns
- Missing labels
- Poor color contrast
- Missing disabled state explanations
- Unclear interactive affordances

---

## Deliverable

The final report should enable designers to:
1. Understand which components are correctly configured
2. Identify specific properties that need adjustment
3. Replace placeholder content with meaningful labels
4. Align their design with PatternFly best practices
5. Prepare the design for development handoff

The report should be detailed enough that a designer can make corrections without needing to research guidelines themselves, while citing sources for transparency and learning.
