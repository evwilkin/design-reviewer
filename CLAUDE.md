## PatternFly Design Review

This project provides automated design review capabilities for PatternFly designs in Figma.

### Design Review Framework

For PatternFly design reviews, follow the comprehensive framework in:
- **DESIGN_REVIEW_PROMPT.md** - Complete review methodology and guidelines
- **QUICK_REVIEW_TEMPLATE.md** - Quick reference template for reviews
- **EXAMPLE_REVIEW_REPORT.md** - Example of a completed review report

### Review Process

When asked to review a PatternFly Figma design:

1. **Extract component data** using Figma MCP tools (not just screenshots)
   - Use `mcp__figma__get_screenshot` for visual context
   - Use `mcp__figma__get_design_context` with `forceCode=true` for component properties

2. **Fetch PatternFly documentation** for identified components
   - Use `mcp__pf-mcp__usePatternFlyDocs` with relevant component URLs

3. **Analyze components** by extracting actual property values from Figma data
   - Compare against PatternFly design guidelines
   - Identify correct configurations and issues
   - Categorize issues by severity (Critical/Major/Moderate/Minor)

4. **Generate structured report** following the template in DESIGN_REVIEW_PROMPT.md
   - Include report header with current date (YYYY-MM-DD format)
   - Focus on designer-facing feedback (not code implementation)
   - Use actual values from Figma MCP data
   - Cite PatternFly guidelines with patternfly.org URLs (not raw GitHub)
   - Provide specific, actionable recommendations

### Key Principles

- Extract actual data from Figma MCP, don't rely on screenshot interpretation
- Focus on design decisions and visual implementation, not code
- Provide constructive, specific, actionable feedback for designers
- Acknowledge correct implementations along with issues
- Cite PatternFly guidelines when noting violations

## Progress updates

At each new phase, add to the steps.md document with a summary of the steps taken and any critical output to be aware of, as well as to the KNOWN_ISSUES.md file with any technical complexities or issue requiring follow-up attention.  At the end of the project, these docs should provide the full plan, along with a history of the process to build out the app and follow-up issues to dig into.


