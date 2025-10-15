import { GeminiVisionAnalysis } from './geminiVision';
import { ValidationResult, ValidationIssue, PositiveFeedback } from '../types';
import { createComponentValidator } from './validators/componentValidator';
import { createLayoutValidator } from './validators/layoutValidator';
import { createColorValidator } from './validators/colorValidator';
import { createTypographyValidator } from './validators/typographyValidator';
import { createAccessibilityValidator } from './validators/accessibilityValidator';

/**
 * Validation Engine
 *
 * Processes Gemini Vision analysis results and generates comprehensive validation feedback.
 * Coordinates all category validators and produces a final ValidationResult.
 */

export class ValidationEngine {
  private componentValidator = createComponentValidator();
  private layoutValidator = createLayoutValidator();
  private colorValidator = createColorValidator();
  private typographyValidator = createTypographyValidator();
  private accessibilityValidator = createAccessibilityValidator();

  /**
   * Validate a design based on Gemini Vision analysis
   */
  async validate(analysis: GeminiVisionAnalysis): Promise<ValidationResult> {
    console.log('🔍 Running validation engine...\n');

    // Collect all validation issues from each category
    const issues: ValidationIssue[] = [];

    console.log('  ↳ Validating components...');
    const componentIssues = this.componentValidator.validate(analysis.components);
    issues.push(...componentIssues);
    console.log(`    Found ${componentIssues.length} component issues`);

    console.log('  ↳ Validating layout and spacing...');
    const layoutIssues = this.layoutValidator.validate(analysis.layout);
    issues.push(...layoutIssues);
    console.log(`    Found ${layoutIssues.length} layout issues`);

    console.log('  ↳ Validating colors...');
    const colorIssues = this.colorValidator.validate(analysis.colors);
    issues.push(...colorIssues);
    console.log(`    Found ${colorIssues.length} color issues`);

    console.log('  ↳ Validating typography...');
    const typographyIssues = this.typographyValidator.validate(analysis.typography);
    issues.push(...typographyIssues);
    console.log(`    Found ${typographyIssues.length} typography issues`);

    console.log('  ↳ Validating accessibility...');
    const accessibilityIssues = this.accessibilityValidator.validate(analysis.accessibility);
    issues.push(...accessibilityIssues);
    console.log(`    Found ${accessibilityIssues.length} accessibility issues\n`);

    // Generate positive feedback
    const positives = this.generatePositiveFeedback(analysis, issues);

    // Calculate summary
    const summary = this.calculateSummary(issues);

    console.log(`✅ Validation complete: ${issues.length} total issues found`);
    console.log(`   Overall score: ${summary.overallScore}/100\n`);

    return {
      summary,
      positives,
      issues
    };
  }

  /**
   * Generate positive feedback based on analysis
   */
  private generatePositiveFeedback(
    analysis: GeminiVisionAnalysis,
    issues: ValidationIssue[]
  ): PositiveFeedback[] {
    const positives: PositiveFeedback[] = [];

    // Check for PatternFly component usage
    const patternFlyComponents = analysis.components.filter(c => c.isPatternFlyComponent);
    if (patternFlyComponents.length > 0) {
      positives.push({
        category: 'components',
        message: `Great! ${patternFlyComponents.length} PatternFly component${
          patternFlyComponents.length > 1 ? 's were' : ' was'
        } detected: ${patternFlyComponents
          .map(c => c.componentName || c.type)
          .slice(0, 5)
          .join(', ')}${patternFlyComponents.length > 5 ? ', and more' : ''}.`,
        docLink: 'https://www.patternfly.org/components/all-components'
      });
    }

    // Check for spacer token usage
    if (analysis.layout.spacing.isUsingSpacerTokens) {
      positives.push({
        category: 'layout',
        message: 'Excellent! Design appears to follow PatternFly spacer token system for consistent spacing.',
        docLink: 'https://www.patternfly.org/design-foundations/spacers'
      });
    }

    // Check for proper alignment
    if (analysis.layout.alignment.isProperlyAligned) {
      positives.push({
        category: 'layout',
        message: 'Well done! Elements are properly aligned, creating a clean visual hierarchy.',
        docLink: 'https://www.patternfly.org/design-foundations/grid'
      });
    }

    // Check for grid usage
    if (analysis.layout.grid.isUsingGrid) {
      positives.push({
        category: 'layout',
        message: 'Nice! Design utilizes a grid system for organized, responsive layout.',
        docLink: 'https://www.patternfly.org/layouts/grid'
      });
    }

    // Check for PatternFly color usage
    const patternFlyColors = analysis.colors.colors.filter(c => c.isPatternFlyToken);
    if (patternFlyColors.length > 0) {
      positives.push({
        category: 'colors',
        message: `Good use of PatternFly color tokens! ${patternFlyColors.length} token${
          patternFlyColors.length > 1 ? 's were' : ' was'
        } identified.`,
        docLink: 'https://www.patternfly.org/design-foundations/colors'
      });
    }

    // Check for PatternFly fonts
    const patternFlyFonts = analysis.typography.fonts.filter(f => f.isPatternFly);
    if (patternFlyFonts.length > 0) {
      positives.push({
        category: 'typography',
        message: `Great! Design uses PatternFly font families (${patternFlyFonts
          .map(f => f.family)
          .join(', ')}).`,
        docLink: 'https://www.patternfly.org/design-foundations/typography'
      });
    }

    // Check for proper hierarchy
    if (analysis.typography.hierarchy.isProper) {
      positives.push({
        category: 'typography',
        message: 'Excellent typographic hierarchy! Text sizes and weights create clear visual organization.',
        docLink: 'https://www.patternfly.org/design-foundations/typography'
      });
    }

    // Check for accessibility - if no major issues
    const a11yErrors = issues.filter(
      i => i.category === 'accessibility' && i.severity === 'error'
    );
    if (a11yErrors.length === 0) {
      positives.push({
        category: 'accessibility',
        message: 'Good accessibility! No critical WCAG violations detected.',
        docLink: 'https://www.patternfly.org/accessibility/accessibility-fundamentals'
      });
    }

    return positives;
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummary(issues: ValidationIssue[]): ValidationResult['summary'] {
    const totalIssues = issues.length;

    // Count by category
    const issuesByCategory: Record<string, number> = {
      components: 0,
      layout: 0,
      colors: 0,
      typography: 0,
      accessibility: 0
    };

    // Count by severity
    const issuesBySeverity: Record<string, number> = {
      error: 0,
      warning: 0,
      info: 0
    };

    issues.forEach(issue => {
      issuesByCategory[issue.category]++;
      issuesBySeverity[issue.severity]++;
    });

    // Calculate overall score (0-100)
    // Scoring: Start at 100, deduct points based on severity
    // Errors: -10 points each
    // Warnings: -5 points each
    // Info: -2 points each
    let score = 100;
    score -= issuesBySeverity.error * 10;
    score -= issuesBySeverity.warning * 5;
    score -= issuesBySeverity.info * 2;

    // Ensure score doesn't go below 0
    score = Math.max(0, score);

    return {
      overallScore: score,
      totalIssues,
      issuesByCategory,
      issuesBySeverity
    };
  }
}

/**
 * Create and export a singleton instance
 */
export function createValidationEngine(): ValidationEngine {
  return new ValidationEngine();
}
