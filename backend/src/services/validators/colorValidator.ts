import { ColorAnalysis } from '../geminiVision';
import { ValidationIssue } from '../../types';

/**
 * Color Validator
 *
 * Validates colors against PatternFly design system color palette and tokens.
 * Checks for proper use of semantic colors and design tokens.
 */

// PatternFly color palette
const PATTERNFLY_COLORS = {
  // Primary colors
  primary: {
    hex: '#0066CC',
    token: '--pf-v5-global-primary-color--100',
    usage: 'Primary actions, links, selected states'
  },
  // Secondary/neutral colors
  secondary: {
    hex: '#6A6E73',
    token: '--pf-v5-global-Color--200',
    usage: 'Secondary text, borders, disabled states'
  },
  // Semantic colors
  success: {
    hex: '#3E8635',
    token: '--pf-v5-global-success-color--100',
    usage: 'Success states, positive feedback'
  },
  warning: {
    hex: '#F0AB00',
    token: '--pf-v5-global-warning-color--100',
    usage: 'Warning states, caution indicators'
  },
  danger: {
    hex: '#C9190B',
    token: '--pf-v5-global-danger-color--100',
    usage: 'Error states, destructive actions'
  },
  info: {
    hex: '#2B9AF3',
    token: '--pf-v5-global-info-color--100',
    usage: 'Informational messages, highlights'
  },
  // Common neutrals
  black: {
    hex: '#151515',
    token: '--pf-v5-global-Color--100',
    usage: 'Primary text, headers'
  },
  white: {
    hex: '#FFFFFF',
    token: '--pf-v5-global-Color--light-100',
    usage: 'Backgrounds, inverted text'
  },
} as const;

/**
 * Validates colors from Gemini Vision analysis
 */
export class ColorValidator {
  /**
   * Validate all colors from the design
   */
  validate(colorAnalysis: ColorAnalysis): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    // Check each color
    if (colorAnalysis.colors && colorAnalysis.colors.length > 0) {
      colorAnalysis.colors.forEach(color => {
        if (!color.isPatternFlyToken) {
          const closestToken = this.findClosestPatternFlyColor(color.hex);
          issues.push({
            category: 'colors',
            severity: 'warning',
            message: `Color ${color.hex} used for "${color.usage}" does not match a PatternFly token.${
              closestToken
                ? ` Consider using ${closestToken.token} (${closestToken.hex}) instead.`
                : ''
            }`,
            docLink: 'https://www.patternfly.org/design-foundations/colors',
            location: color.usage
          });
        }
      });
    } else {
      issues.push({
        category: 'colors',
        severity: 'info',
        message: 'No colors detected in the design analysis.',
        docLink: 'https://www.patternfly.org/design-foundations/colors',
        location: 'N/A'
      });
    }

    // Process specific color issues
    if (colorAnalysis.colorIssues && colorAnalysis.colorIssues.length > 0) {
      colorAnalysis.colorIssues.forEach(issue => {
        const severity = this.determineColorIssueSeverity(issue);
        issues.push({
          category: 'colors',
          severity,
          message: issue,
          docLink: 'https://www.patternfly.org/design-foundations/colors',
          location: 'Color usage'
        });
      });
    }

    return issues;
  }

  /**
   * Find the closest PatternFly color to a given hex value
   */
  private findClosestPatternFlyColor(hex: string): typeof PATTERNFLY_COLORS[keyof typeof PATTERNFLY_COLORS] | null {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return null;

    let closest: typeof PATTERNFLY_COLORS[keyof typeof PATTERNFLY_COLORS] | null = null;
    let minDistance = Infinity;

    Object.values(PATTERNFLY_COLORS).forEach(pfColor => {
      const pfRgb = this.hexToRgb(pfColor.hex);
      if (!pfRgb) return;

      const distance = this.colorDistance(rgb, pfRgb);
      if (distance < minDistance) {
        minDistance = distance;
        closest = pfColor;
      }
    });

    // Only return if the color is reasonably close (threshold: 50)
    return minDistance < 50 ? closest : null;
  }

  /**
   * Convert hex color to RGB
   */
  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    // Remove # if present
    hex = hex.replace(/^#/, '');

    // Handle 3-character hex
    if (hex.length === 3) {
      hex = hex.split('').map(char => char + char).join('');
    }

    if (hex.length !== 6) return null;

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    if (isNaN(r) || isNaN(g) || isNaN(b)) return null;

    return { r, g, b };
  }

  /**
   * Calculate Euclidean distance between two RGB colors
   */
  private colorDistance(
    rgb1: { r: number; g: number; b: number },
    rgb2: { r: number; g: number; b: number }
  ): number {
    return Math.sqrt(
      Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
    );
  }

  /**
   * Determine severity for color issues
   */
  private determineColorIssueSeverity(issue: string): 'error' | 'warning' | 'info' {
    const lowerIssue = issue.toLowerCase();

    // Critical color issues (accessibility)
    if (
      lowerIssue.includes('contrast') ||
      lowerIssue.includes('accessibility') ||
      lowerIssue.includes('unreadable')
    ) {
      return 'error';
    }

    // Important color issues
    if (
      lowerIssue.includes('inconsistent') ||
      lowerIssue.includes('off-brand') ||
      lowerIssue.includes('not recommended')
    ) {
      return 'warning';
    }

    // Informational color observations
    return 'info';
  }

  /**
   * Get semantic color recommendations
   */
  getSemanticColorRecommendation(usage: string): string | null {
    const lowerUsage = usage.toLowerCase();

    if (lowerUsage.includes('error') || lowerUsage.includes('danger') || lowerUsage.includes('delete')) {
      return PATTERNFLY_COLORS.danger.token;
    }

    if (lowerUsage.includes('success') || lowerUsage.includes('complete') || lowerUsage.includes('approved')) {
      return PATTERNFLY_COLORS.success.token;
    }

    if (lowerUsage.includes('warning') || lowerUsage.includes('caution')) {
      return PATTERNFLY_COLORS.warning.token;
    }

    if (lowerUsage.includes('info') || lowerUsage.includes('information')) {
      return PATTERNFLY_COLORS.info.token;
    }

    if (lowerUsage.includes('primary') || lowerUsage.includes('action') || lowerUsage.includes('link')) {
      return PATTERNFLY_COLORS.primary.token;
    }

    return null;
  }
}

/**
 * Create and export a singleton instance
 */
export function createColorValidator(): ColorValidator {
  return new ColorValidator();
}
