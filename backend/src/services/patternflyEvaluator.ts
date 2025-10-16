/**
 * PatternFly Design System Evaluator
 *
 * This service evaluates design elements against PatternFly guidelines
 * using the PatternFly MCP server and documentation.
 */

import { MCPClientManager } from './mcpClient';

export interface DesignElements {
  colors: string[];
  fonts: string[];
  components: string[];
  variables: any[];
  spacing?: any[];
  typography?: any[];
}

export interface EvaluationResult {
  score: number;
  issues: Issue[];
  details: {
    colorCompliance: number;
    typographyCompliance: number;
    componentCompliance: number;
    spacingCompliance: number;
  };
  recommendations: Recommendation[];
}

export interface Issue {
  severity: 'error' | 'warning' | 'info';
  category: 'color' | 'typography' | 'component' | 'spacing' | 'accessibility';
  title: string;
  description: string;
  recommendation?: string;
  affectedElements?: string[];
}

export interface Recommendation {
  category: string;
  suggestion: string;
  documentation?: string;
}

export class PatternFlyEvaluator {
  private mcpManager: MCPClientManager;
  private patternflyGuidelines: any = null;

  constructor(mcpManager: MCPClientManager) {
    this.mcpManager = mcpManager;
  }

  /**
   * Fetch PatternFly guidelines from MCP server
   */
  async fetchGuidelines(): Promise<void> {
    try {
      if (!this.mcpManager.isConnected('patternfly')) {
        console.warn('PatternFly MCP not connected, using fallback guidelines');
        this.patternflyGuidelines = this.getFallbackGuidelines();
        return;
      }

      // Fetch color guidelines
      const colorDocs = await this.mcpManager.callTool('patternfly', 'usePatternFlyDocs', {
        urlList: ['https://raw.githubusercontent.com/patternfly/patternfly-org/refs/heads/main/packages/documentation-site/patternfly-docs/content/design-guidelines/styles/colors/colors.md']
      });

      // Fetch typography guidelines
      const typographyDocs = await this.mcpManager.callTool('patternfly', 'usePatternFlyDocs', {
        urlList: ['https://raw.githubusercontent.com/patternfly/patternfly-org/refs/heads/main/packages/documentation-site/patternfly-docs/content/design-guidelines/styles/typography/typography.md']
      });

      // Fetch spacing guidelines
      const spacingDocs = await this.mcpManager.callTool('patternfly', 'usePatternFlyDocs', {
        urlList: ['https://raw.githubusercontent.com/patternfly/patternfly-org/refs/heads/main/packages/documentation-site/patternfly-docs/content/design-guidelines/styles/spacing/spacing.md']
      });

      this.patternflyGuidelines = {
        colors: this.parseColorGuidelines(colorDocs),
        typography: this.parseTypographyGuidelines(typographyDocs),
        spacing: this.parseSpacingGuidelines(spacingDocs)
      };

      console.log('✅ PatternFly guidelines loaded successfully');
    } catch (error) {
      console.error('Error fetching PatternFly guidelines:', error);
      this.patternflyGuidelines = this.getFallbackGuidelines();
    }
  }

  /**
   * Evaluate design elements against PatternFly guidelines
   */
  async evaluate(elements: DesignElements): Promise<EvaluationResult> {
    if (!this.patternflyGuidelines) {
      await this.fetchGuidelines();
    }

    const issues: Issue[] = [];
    const recommendations: Recommendation[] = [];

    // Evaluate colors
    const colorEval = this.evaluateColors(elements.colors);
    issues.push(...colorEval.issues);
    const colorCompliance = colorEval.compliance;

    // Evaluate typography
    const typographyEval = this.evaluateTypography(elements.fonts);
    issues.push(...typographyEval.issues);
    const typographyCompliance = typographyEval.compliance;

    // Evaluate components
    const componentEval = this.evaluateComponents(elements.components);
    issues.push(...componentEval.issues);
    const componentCompliance = componentEval.compliance;

    // Evaluate spacing (if available)
    const spacingCompliance = elements.spacing
      ? this.evaluateSpacing(elements.spacing).compliance
      : 100;

    // Generate recommendations
    if (colorCompliance < 80) {
      recommendations.push({
        category: 'color',
        suggestion: 'Use PatternFly color tokens for better consistency and theme support',
        documentation: 'https://www.patternfly.org/design-foundations/colors'
      });
    }

    if (typographyCompliance < 80) {
      recommendations.push({
        category: 'typography',
        suggestion: 'Adopt Red Hat fonts (Red Hat Display and Red Hat Text) as specified in PatternFly',
        documentation: 'https://www.patternfly.org/design-foundations/typography'
      });
    }

    // Calculate overall score
    const score = Math.round(
      (colorCompliance * 0.3) +
      (typographyCompliance * 0.3) +
      (componentCompliance * 0.25) +
      (spacingCompliance * 0.15)
    );

    return {
      score,
      issues,
      details: {
        colorCompliance,
        typographyCompliance,
        componentCompliance,
        spacingCompliance
      },
      recommendations
    };
  }

  /**
   * Evaluate colors against PatternFly color tokens
   */
  private evaluateColors(colors: string[]): { issues: Issue[]; compliance: number } {
    const issues: Issue[] = [];
    const patternflyColors = this.patternflyGuidelines?.colors || this.getPatternFlyColorTokens();

    const nonCompliantColors = colors.filter(color => {
      const normalized = color.toLowerCase();
      return !patternflyColors.some((pfColor: string) =>
        normalized === pfColor.toLowerCase()
      );
    });

    if (nonCompliantColors.length > 0) {
      issues.push({
        severity: nonCompliantColors.length > colors.length / 2 ? 'error' : 'warning',
        category: 'color',
        title: 'Non-PatternFly colors detected',
        description: `Found ${nonCompliantColors.length} color(s) that don't match PatternFly color tokens`,
        recommendation: 'Use PatternFly color tokens for consistent theming and accessibility',
        affectedElements: nonCompliantColors.slice(0, 5) // Show up to 5 examples
      });
    }

    const compliance = colors.length > 0
      ? Math.round(((colors.length - nonCompliantColors.length) / colors.length) * 100)
      : 100;

    return { issues, compliance };
  }

  /**
   * Evaluate typography against PatternFly font guidelines
   */
  private evaluateTypography(fonts: string[]): { issues: Issue[]; compliance: number } {
    const issues: Issue[] = [];
    const patternflyFonts = ['Red Hat Display', 'Red Hat Text', 'RedHatDisplay', 'RedHatText'];

    const hasPatternFlyFont = fonts.some(font =>
      patternflyFonts.some(pfFont => font.toLowerCase().includes(pfFont.toLowerCase()))
    );

    if (!hasPatternFlyFont && fonts.length > 0) {
      issues.push({
        severity: 'error',
        category: 'typography',
        title: 'Non-PatternFly font family',
        description: 'PatternFly uses Red Hat Display and Red Hat Text font families',
        recommendation: 'Update typography to use Red Hat font families',
        affectedElements: fonts
      });
    }

    const compliance = hasPatternFlyFont ? 100 : fonts.length === 0 ? 100 : 50;
    return { issues, compliance };
  }

  /**
   * Evaluate components against PatternFly component patterns
   * Complete list from PatternFly MCP ComponentDocs.js
   */
  private evaluateComponents(components: string[]): { issues: Issue[]; compliance: number } {
    const issues: Issue[] = [];

    // Complete list of PatternFly components from ComponentDocs.js
    const patternflyComponents = [
      'AboutModal', 'Accordion', 'ActionList', 'Alert', 'ApplicationLauncher', 'Avatar',
      'BackToTop', 'Backdrop', 'BackgroundImage', 'Badge', 'Banner', 'Brand', 'Breadcrumb',
      'Button', 'CalendarMonth', 'Card', 'Checkbox', 'ChipDeprecated', 'Chip', 'ClipboardCopy',
      'CodeBlock', 'CodeEditor', 'Content', 'DataList', 'DatePicker', 'DateTimePicker',
      'DescriptionList', 'Divider', 'DragAndDrop', 'Drawer', 'Dropdown', 'DualListSelector',
      'EmptyState', 'ExpandableSection', 'FileUpload', 'Form', 'FormControl', 'FormSelect',
      'HelperText', 'Hint', 'Icon', 'InlineEdit', 'InputGroup', 'Input', 'JumpLinks',
      'Label', 'List', 'LoginPage', 'Masthead', 'Menu', 'MenuToggle', 'Modal',
      'Navigation', 'Nav', 'NotificationBadge', 'NotificationDrawer', 'NumberInput',
      'OverflowMenu', 'Page', 'Pagination', 'Panel', 'Popover', 'Progress', 'ProgressStepper',
      'Radio', 'SearchInput', 'Select', 'Sidebar', 'SimpleList', 'Skeleton', 'SkipToContent',
      'Slider', 'Spinner', 'Switch', 'Table', 'Tabs', 'Tab', 'TextArea', 'TextInput',
      'TextInputGroup', 'TileDeprecated', 'Tile', 'TimePicker', 'Timestamp', 'Title',
      'ToggleGroup', 'Toolbar', 'Tooltip', 'TreeView', 'Truncate', 'Wizard'
    ];

    const recognizedComponents = components.filter(comp =>
      patternflyComponents.some(pfComp =>
        comp.toLowerCase().includes(pfComp.toLowerCase()) ||
        pfComp.toLowerCase().includes(comp.toLowerCase())
      )
    );

    const unrecognizedComponents = components.filter(comp =>
      !patternflyComponents.some(pfComp =>
        comp.toLowerCase().includes(pfComp.toLowerCase()) ||
        pfComp.toLowerCase().includes(comp.toLowerCase())
      )
    );

    if (unrecognizedComponents.length > 0) {
      issues.push({
        severity: 'info',
        category: 'component',
        title: 'Custom components detected',
        description: `Found ${unrecognizedComponents.length} component(s) that don't match standard PatternFly components`,
        recommendation: 'Verify these components follow PatternFly patterns and accessibility guidelines',
        affectedElements: unrecognizedComponents.slice(0, 5)
      });
    }

    const compliance = components.length > 0
      ? Math.round((recognizedComponents.length / components.length) * 100)
      : 100;

    return { issues, compliance };
  }

  /**
   * Evaluate spacing against PatternFly spacing scale
   */
  private evaluateSpacing(spacing: any[]): { issues: Issue[]; compliance: number } {
    const issues: Issue[] = [];
    const patternflySpacingScale = [0, 4, 8, 16, 24, 32, 48, 64];

    // For now, return high compliance
    // TODO: Implement spacing validation logic
    const compliance = 90;

    return { issues, compliance };
  }

  /**
   * Parse color guidelines from MCP response
   */
  private parseColorGuidelines(docs: any): string[] {
    // TODO: Parse actual color tokens from documentation
    return this.getPatternFlyColorTokens();
  }

  /**
   * Parse typography guidelines from MCP response
   */
  private parseTypographyGuidelines(docs: any): any {
    // TODO: Parse actual typography guidelines
    return {
      fonts: ['Red Hat Display', 'Red Hat Text'],
      sizes: [12, 14, 16, 18, 20, 24, 28, 32, 36]
    };
  }

  /**
   * Parse spacing guidelines from MCP response
   */
  private parseSpacingGuidelines(docs: any): any {
    // TODO: Parse actual spacing scale
    return {
      scale: [0, 4, 8, 16, 24, 32, 48, 64]
    };
  }

  /**
   * Get fallback guidelines when MCP is not available
   */
  private getFallbackGuidelines(): any {
    return {
      colors: this.getPatternFlyColorTokens(),
      typography: {
        fonts: ['Red Hat Display', 'Red Hat Text'],
        sizes: [12, 14, 16, 18, 20, 24, 28, 32, 36]
      },
      spacing: {
        scale: [0, 4, 8, 16, 24, 32, 48, 64]
      }
    };
  }

  /**
   * Get PatternFly color tokens (subset for basic validation)
   */
  private getPatternFlyColorTokens(): string[] {
    return [
      // Primary blues
      '#06c', '#004080', '#002952',
      // Grays
      '#151515', '#212427', '#3c3f42', '#6a6e73', '#8a8d90', '#c7c7c7', '#d2d2d2', '#ededed', '#f0f0f0', '#fafafa',
      // White
      '#ffffff',
      // Status colors
      '#3e8635', '#f0ab00', '#c9190b', '#0066cc',
      // Additional blues
      '#002f5d', '#004080', '#0066cc', '#2b9af3', '#7cbbf7'
    ];
  }
}
