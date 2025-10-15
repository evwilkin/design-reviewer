import { AccessibilityAnalysis } from '../geminiVision';
import { ValidationIssue } from '../../types';

/**
 * Accessibility Validator
 *
 * Validates accessibility against WCAG 2.1 standards and PatternFly a11y guidelines.
 * Checks contrast ratios, labeling, keyboard navigation, and ARIA usage.
 */

// WCAG contrast ratio requirements
const WCAG_CONTRAST = {
  AA_NORMAL: 4.5,      // Normal text (< 18pt or < 14pt bold)
  AA_LARGE: 3.0,       // Large text (>= 18pt or >= 14pt bold)
  AAA_NORMAL: 7.0,     // Enhanced contrast for normal text
  AAA_LARGE: 4.5,      // Enhanced contrast for large text
  UI_COMPONENTS: 3.0,  // Non-text UI components
} as const;

/**
 * Validates accessibility from Gemini Vision analysis
 */
export class AccessibilityValidator {
  /**
   * Validate accessibility
   */
  validate(accessibility: AccessibilityAnalysis): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    // Validate contrast
    issues.push(...this.validateContrast(accessibility.contrastIssues));

    // Validate labeling
    issues.push(...this.validateLabeling(accessibility.labelingIssues));

    // Validate keyboard navigation
    issues.push(...this.validateKeyboardNavigation(accessibility.keyboardNavigationConcerns));

    // Validate ARIA
    issues.push(...this.validateAria(accessibility.ariaIssues));

    return issues;
  }

  /**
   * Validate contrast ratios
   */
  private validateContrast(contrastIssues: string[]): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!contrastIssues || contrastIssues.length === 0) {
      // No issues detected - this is good!
      return issues;
    }

    contrastIssues.forEach(issue => {
      const severity = this.determineContrastSeverity(issue);
      issues.push({
        category: 'accessibility',
        severity,
        message: `Contrast issue: ${issue}. WCAG AA requires 4.5:1 for normal text and 3:1 for large text.`,
        docLink: 'https://www.patternfly.org/accessibility/accessibility-fundamentals',
        location: 'Color contrast'
      });
    });

    return issues;
  }

  /**
   * Validate labeling
   */
  private validateLabeling(labelingIssues: string[]): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!labelingIssues || labelingIssues.length === 0) {
      return issues;
    }

    labelingIssues.forEach(issue => {
      issues.push({
        category: 'accessibility',
        severity: 'error',
        message: `Labeling issue: ${issue}. All form inputs must have accessible labels.`,
        docLink: 'https://www.patternfly.org/accessibility/product-development-guide#labels-and-instructions',
        location: 'Form labels'
      });
    });

    return issues;
  }

  /**
   * Validate keyboard navigation
   */
  private validateKeyboardNavigation(navigationConcerns: string[]): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!navigationConcerns || navigationConcerns.length === 0) {
      return issues;
    }

    navigationConcerns.forEach(concern => {
      const severity = this.determineKeyboardNavSeverity(concern);
      issues.push({
        category: 'accessibility',
        severity,
        message: `Keyboard navigation concern: ${concern}`,
        docLink: 'https://www.patternfly.org/accessibility/product-development-guide#keyboard-access',
        location: 'Keyboard navigation'
      });
    });

    return issues;
  }

  /**
   * Validate ARIA usage
   */
  private validateAria(ariaIssues: string[]): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!ariaIssues || ariaIssues.length === 0) {
      return issues;
    }

    ariaIssues.forEach(issue => {
      const severity = this.determineAriaSeverity(issue);
      issues.push({
        category: 'accessibility',
        severity,
        message: `ARIA issue: ${issue}`,
        docLink: 'https://www.patternfly.org/accessibility/product-development-guide#aria',
        location: 'ARIA attributes'
      });
    });

    return issues;
  }

  /**
   * Determine severity for contrast issues
   */
  private determineContrastSeverity(issue: string): 'error' | 'warning' | 'info' {
    const lowerIssue = issue.toLowerCase();

    // Critical contrast issues (likely WCAG failures)
    if (
      lowerIssue.includes('fail') ||
      lowerIssue.includes('below') ||
      lowerIssue.includes('insufficient') ||
      lowerIssue.includes('unreadable') ||
      lowerIssue.includes('poor')
    ) {
      return 'error';
    }

    // Borderline or AAA-level concerns
    if (
      lowerIssue.includes('borderline') ||
      lowerIssue.includes('aaa') ||
      lowerIssue.includes('enhanced')
    ) {
      return 'warning';
    }

    return 'info';
  }

  /**
   * Determine severity for keyboard navigation issues
   */
  private determineKeyboardNavSeverity(concern: string): 'error' | 'warning' | 'info' {
    const lowerConcern = concern.toLowerCase();

    // Critical keyboard nav issues
    if (
      lowerConcern.includes('no focus') ||
      lowerConcern.includes('not accessible') ||
      lowerConcern.includes('keyboard trap') ||
      lowerConcern.includes('cannot reach')
    ) {
      return 'error';
    }

    // Important keyboard nav issues
    if (
      lowerConcern.includes('unclear') ||
      lowerConcern.includes('difficult') ||
      lowerConcern.includes('missing indicator')
    ) {
      return 'warning';
    }

    return 'info';
  }

  /**
   * Determine severity for ARIA issues
   */
  private determineAriaSeverity(issue: string): 'error' | 'warning' | 'info' {
    const lowerIssue = issue.toLowerCase();

    // Critical ARIA issues
    if (
      lowerIssue.includes('missing') ||
      lowerIssue.includes('required') ||
      lowerIssue.includes('incorrect role') ||
      lowerIssue.includes('invalid')
    ) {
      return 'error';
    }

    // Important ARIA issues
    if (
      lowerIssue.includes('should have') ||
      lowerIssue.includes('recommend') ||
      lowerIssue.includes('better')
    ) {
      return 'warning';
    }

    return 'info';
  }

  /**
   * Calculate contrast ratio between two colors
   * Note: This is a simplified version - real implementation would use actual color values
   */
  calculateContrastRatio(foreground: string, background: string): number {
    // This is a placeholder - actual implementation would:
    // 1. Convert hex to RGB
    // 2. Convert RGB to relative luminance
    // 3. Calculate contrast ratio using (L1 + 0.05) / (L2 + 0.05)
    // For now, return a default value
    return 0;
  }

  /**
   * Check if contrast ratio meets WCAG AA standard
   */
  meetsWCAG_AA(contrastRatio: number, isLargeText: boolean = false): boolean {
    return isLargeText
      ? contrastRatio >= WCAG_CONTRAST.AA_LARGE
      : contrastRatio >= WCAG_CONTRAST.AA_NORMAL;
  }

  /**
   * Check if contrast ratio meets WCAG AAA standard
   */
  meetsWCAG_AAA(contrastRatio: number, isLargeText: boolean = false): boolean {
    return isLargeText
      ? contrastRatio >= WCAG_CONTRAST.AAA_LARGE
      : contrastRatio >= WCAG_CONTRAST.AAA_NORMAL;
  }
}

/**
 * Create and export a singleton instance
 */
export function createAccessibilityValidator(): AccessibilityValidator {
  return new AccessibilityValidator();
}
