import { TypographyAnalysis } from '../geminiVision';
import { ValidationIssue } from '../../types';

/**
 * Typography Validator
 *
 * Validates typography against PatternFly design system standards.
 * Checks font families, hierarchy, and type scale adherence.
 */

// PatternFly font families
const PATTERNFLY_FONTS = {
  display: {
    family: 'Red Hat Display',
    usage: 'Headings (h1, h2, h3, etc.)',
    fallback: 'Arial, Helvetica, sans-serif'
  },
  text: {
    family: 'Red Hat Text',
    usage: 'Body text, paragraphs',
    fallback: 'Arial, Helvetica, sans-serif'
  },
  mono: {
    family: 'RedHatMono',
    usage: 'Code, monospace content',
    fallback: 'Courier New, monospace'
  },
} as const;

// PatternFly type scale
const TYPE_SCALE = {
  '4xl': { fontSize: '36px', lineHeight: '44px', usage: 'h1, display text' },
  '3xl': { fontSize: '28px', lineHeight: '36px', usage: 'h2' },
  '2xl': { fontSize: '24px', lineHeight: '32px', usage: 'h3' },
  'xl': { fontSize: '20px', lineHeight: '28px', usage: 'h4' },
  'lg': { fontSize: '18px', lineHeight: '26px', usage: 'h5, large body' },
  'md': { fontSize: '16px', lineHeight: '24px', usage: 'h6, body text' },
  'sm': { fontSize: '14px', lineHeight: '20px', usage: 'small text, labels' },
  'xs': { fontSize: '12px', lineHeight: '18px', usage: 'captions, metadata' },
} as const;

/**
 * Validates typography from Gemini Vision analysis
 */
export class TypographyValidator {
  /**
   * Validate typography
   */
  validate(typography: TypographyAnalysis): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    // Validate font families
    issues.push(...this.validateFonts(typography.fonts));

    // Validate hierarchy
    issues.push(...this.validateHierarchy(typography.hierarchy));

    return issues;
  }

  /**
   * Validate font families
   */
  private validateFonts(fonts: TypographyAnalysis['fonts']): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!fonts || fonts.length === 0) {
      issues.push({
        category: 'typography',
        severity: 'info',
        message: 'No fonts detected in the design analysis.',
        docLink: 'https://www.patternfly.org/design-foundations/typography',
        location: 'N/A'
      });
      return issues;
    }

    fonts.forEach(font => {
      if (!font.isPatternFly) {
        const recommendation = this.recommendPatternFlyFont(font.usage);
        issues.push({
          category: 'typography',
          severity: 'warning',
          message: `Font "${font.family}" used for "${font.usage}" is not a PatternFly font.${
            recommendation
              ? ` Consider using ${recommendation.family} for ${recommendation.usage}.`
              : ' PatternFly uses Red Hat Display for headings and Red Hat Text for body text.'
          }`,
          docLink: 'https://www.patternfly.org/design-foundations/typography',
          location: font.usage
        });
      }
    });

    // Check if essential PatternFly fonts are used
    const hasDisplayFont = fonts.some(f => this.isPatternFlyFont(f.family, 'display'));
    const hasTextFont = fonts.some(f => this.isPatternFlyFont(f.family, 'text'));

    if (!hasDisplayFont && !hasTextFont) {
      issues.push({
        category: 'typography',
        severity: 'warning',
        message: 'Design does not appear to use PatternFly fonts. PatternFly uses Red Hat Display for headings and Red Hat Text for body text.',
        docLink: 'https://www.patternfly.org/design-foundations/typography',
        location: 'Font families'
      });
    }

    return issues;
  }

  /**
   * Validate typographic hierarchy
   */
  private validateHierarchy(hierarchy: TypographyAnalysis['hierarchy']): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (!hierarchy.isProper) {
      issues.push({
        category: 'typography',
        severity: 'warning',
        message: 'Typographic hierarchy does not follow best practices. Proper hierarchy is essential for readability and visual organization.',
        docLink: 'https://www.patternfly.org/design-foundations/typography',
        location: 'Typography hierarchy'
      });
    }

    // Process specific hierarchy issues
    if (hierarchy.issues && hierarchy.issues.length > 0) {
      hierarchy.issues.forEach(issue => {
        const severity = this.determineHierarchySeverity(issue);
        issues.push({
          category: 'typography',
          severity,
          message: issue,
          docLink: 'https://www.patternfly.org/design-foundations/typography',
          location: 'Typography hierarchy'
        });
      });
    }

    return issues;
  }

  /**
   * Check if a font family is a PatternFly font
   */
  private isPatternFlyFont(family: string, type?: 'display' | 'text' | 'mono'): boolean {
    const normalized = family.toLowerCase().replace(/\s+/g, '');

    if (type) {
      const pfFont = PATTERNFLY_FONTS[type];
      return normalized.includes(pfFont.family.toLowerCase().replace(/\s+/g, ''));
    }

    // Check against all PatternFly fonts
    return Object.values(PATTERNFLY_FONTS).some(pfFont =>
      normalized.includes(pfFont.family.toLowerCase().replace(/\s+/g, ''))
    );
  }

  /**
   * Recommend a PatternFly font based on usage
   */
  private recommendPatternFlyFont(usage: string): typeof PATTERNFLY_FONTS[keyof typeof PATTERNFLY_FONTS] | null {
    const lowerUsage = usage.toLowerCase();

    if (
      lowerUsage.includes('heading') ||
      lowerUsage.includes('title') ||
      lowerUsage.includes('h1') ||
      lowerUsage.includes('h2') ||
      lowerUsage.includes('h3')
    ) {
      return PATTERNFLY_FONTS.display;
    }

    if (
      lowerUsage.includes('code') ||
      lowerUsage.includes('monospace') ||
      lowerUsage.includes('console')
    ) {
      return PATTERNFLY_FONTS.mono;
    }

    if (
      lowerUsage.includes('body') ||
      lowerUsage.includes('paragraph') ||
      lowerUsage.includes('text')
    ) {
      return PATTERNFLY_FONTS.text;
    }

    return null;
  }

  /**
   * Determine severity for hierarchy issues
   */
  private determineHierarchySeverity(issue: string): 'error' | 'warning' | 'info' {
    const lowerIssue = issue.toLowerCase();

    // Critical hierarchy issues
    if (
      lowerIssue.includes('no hierarchy') ||
      lowerIssue.includes('completely flat') ||
      lowerIssue.includes('same size')
    ) {
      return 'error';
    }

    // Important hierarchy issues
    if (
      lowerIssue.includes('weak') ||
      lowerIssue.includes('unclear') ||
      lowerIssue.includes('inconsistent') ||
      lowerIssue.includes('reversed')
    ) {
      return 'warning';
    }

    // Informational hierarchy observations
    return 'info';
  }

  /**
   * Get type scale recommendation
   */
  getTypeScaleRecommendation(usage: string): typeof TYPE_SCALE[keyof typeof TYPE_SCALE] | null {
    const lowerUsage = usage.toLowerCase();

    if (lowerUsage.includes('h1') || lowerUsage.includes('display')) {
      return TYPE_SCALE['4xl'];
    }
    if (lowerUsage.includes('h2')) {
      return TYPE_SCALE['3xl'];
    }
    if (lowerUsage.includes('h3')) {
      return TYPE_SCALE['2xl'];
    }
    if (lowerUsage.includes('h4')) {
      return TYPE_SCALE['xl'];
    }
    if (lowerUsage.includes('h5')) {
      return TYPE_SCALE['lg'];
    }
    if (lowerUsage.includes('h6')) {
      return TYPE_SCALE['md'];
    }
    if (lowerUsage.includes('small') || lowerUsage.includes('label')) {
      return TYPE_SCALE['sm'];
    }
    if (lowerUsage.includes('caption') || lowerUsage.includes('metadata')) {
      return TYPE_SCALE['xs'];
    }

    // Default body text
    return TYPE_SCALE['md'];
  }
}

/**
 * Create and export a singleton instance
 */
export function createTypographyValidator(): TypographyValidator {
  return new TypographyValidator();
}
