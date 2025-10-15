import { LayoutAnalysis } from '../geminiVision';
import { ValidationIssue } from '../../types';

/**
 * Layout Validator
 *
 * Validates layout and spacing against PatternFly design system standards.
 * Checks adherence to spacer tokens, alignment, and grid system.
 */

// PatternFly spacer tokens
const SPACER_TOKENS = {
  xs: { value: 4, token: '--pf-v5-global-spacer--xs' },
  sm: { value: 8, token: '--pf-v5-global-spacer--sm' },
  md: { value: 16, token: '--pf-v5-global-spacer--md' },
  lg: { value: 24, token: '--pf-v5-global-spacer--lg' },
  xl: { value: 32, token: '--pf-v5-global-spacer--xl' },
  '2xl': { value: 48, token: '--pf-v5-global-spacer--2xl' },
  '3xl': { value: 64, token: '--pf-v5-global-spacer--3xl' },
} as const;

/**
 * Validates layout from Gemini Vision analysis
 */
export class LayoutValidator {
  /**
   * Validate layout and spacing
   */
  validate(layout: LayoutAnalysis): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    // Validate spacing
    issues.push(...this.validateSpacing(layout.spacing));

    // Validate alignment
    issues.push(...this.validateAlignment(layout.alignment));

    // Validate grid usage
    issues.push(...this.validateGrid(layout.grid));

    return issues;
  }

  /**
   * Validate spacing against PatternFly spacer tokens
   */
  private validateSpacing(spacing: LayoutAnalysis['spacing']): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!spacing.isUsingSpacerTokens) {
      issues.push({
        category: 'layout',
        severity: 'warning',
        message: 'Design does not appear to use PatternFly spacer tokens. PatternFly uses an 8px base spacing system for consistency.',
        docLink: 'https://www.patternfly.org/design-foundations/spacers',
        location: 'Overall spacing'
      });
    }

    // Process specific spacing issues
    if (spacing.spacingIssues && spacing.spacingIssues.length > 0) {
      spacing.spacingIssues.forEach(issue => {
        const severity = this.determineSpacingSeverity(issue);
        issues.push({
          category: 'layout',
          severity,
          message: issue,
          docLink: 'https://www.patternfly.org/design-foundations/spacers',
          location: 'Spacing'
        });
      });
    }

    return issues;
  }

  /**
   * Validate alignment
   */
  private validateAlignment(alignment: LayoutAnalysis['alignment']): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!alignment.isProperlyAligned) {
      issues.push({
        category: 'layout',
        severity: 'warning',
        message: 'Design has alignment issues. Proper alignment is crucial for visual hierarchy and readability.',
        docLink: 'https://www.patternfly.org/design-foundations/grid',
        location: 'Overall alignment'
      });
    }

    // Process specific alignment issues
    if (alignment.alignmentIssues && alignment.alignmentIssues.length > 0) {
      alignment.alignmentIssues.forEach(issue => {
        const severity = this.determineAlignmentSeverity(issue);
        issues.push({
          category: 'layout',
          severity,
          message: issue,
          docLink: 'https://www.patternfly.org/design-foundations/grid',
          location: 'Alignment'
        });
      });
    }

    return issues;
  }

  /**
   * Validate grid usage
   */
  private validateGrid(grid: LayoutAnalysis['grid']): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!grid.isUsingGrid) {
      issues.push({
        category: 'layout',
        severity: 'info',
        message: 'Design does not appear to use a grid system. PatternFly provides a flexible grid system for responsive layouts.',
        docLink: 'https://www.patternfly.org/layouts/grid',
        location: 'Grid system'
      });
    }

    // Add any specific grid notes as info
    if (grid.gridNotes) {
      issues.push({
        category: 'layout',
        severity: 'info',
        message: `Grid observation: ${grid.gridNotes}`,
        docLink: 'https://www.patternfly.org/layouts/grid',
        location: 'Grid system'
      });
    }

    return issues;
  }

  /**
   * Determine severity for spacing issues
   */
  private determineSpacingSeverity(issue: string): 'error' | 'warning' | 'info' {
    const lowerIssue = issue.toLowerCase();

    // Critical spacing issues
    if (
      lowerIssue.includes('no spacing') ||
      lowerIssue.includes('overlapping') ||
      lowerIssue.includes('negative')
    ) {
      return 'error';
    }

    // Important spacing issues
    if (
      lowerIssue.includes('inconsistent') ||
      lowerIssue.includes('incorrect') ||
      lowerIssue.includes('not following')
    ) {
      return 'warning';
    }

    // Informational spacing observations
    return 'info';
  }

  /**
   * Determine severity for alignment issues
   */
  private determineAlignmentSeverity(issue: string): 'error' | 'warning' | 'info' {
    const lowerIssue = issue.toLowerCase();

    // Critical alignment issues
    if (
      lowerIssue.includes('severely misaligned') ||
      lowerIssue.includes('no alignment')
    ) {
      return 'error';
    }

    // Important alignment issues
    if (
      lowerIssue.includes('misaligned') ||
      lowerIssue.includes('off-grid') ||
      lowerIssue.includes('inconsistent')
    ) {
      return 'warning';
    }

    // Informational alignment observations
    return 'info';
  }

  /**
   * Get recommended spacer token for a pixel value
   */
  getRecommendedSpacerToken(pixels: number): string | null {
    // Find the closest spacer token
    let closest: { name: string; value: number; token: string } | null = null;
    let minDiff = Infinity;

    Object.entries(SPACER_TOKENS).forEach(([name, { value, token }]) => {
      const diff = Math.abs(pixels - value);
      if (diff < minDiff) {
        minDiff = diff;
        closest = { name, value, token };
      }
    });

    return closest ? `${closest.token} (${closest.value}px)` : null;
  }
}

/**
 * Create and export a singleton instance
 */
export function createLayoutValidator(): LayoutValidator {
  return new LayoutValidator();
}
