import { ComponentAnalysis } from '../geminiVision';
import { ValidationIssue } from '../../types';

/**
 * Component Validator
 *
 * Validates UI components against PatternFly design system standards.
 * Checks if components match PatternFly component patterns and usage guidelines.
 */

// Known PatternFly components and their documentation links
const PATTERNFLY_COMPONENTS = {
  Button: 'https://www.patternfly.org/components/button',
  TextInput: 'https://www.patternfly.org/components/forms/text-input',
  Select: 'https://www.patternfly.org/components/menus/select',
  Card: 'https://www.patternfly.org/components/card',
  Table: 'https://www.patternfly.org/components/table',
  Tabs: 'https://www.patternfly.org/components/tabs',
  Modal: 'https://www.patternfly.org/components/modal',
  Alert: 'https://www.patternfly.org/components/alert',
  Wizard: 'https://www.patternfly.org/components/wizard',
  Navigation: 'https://www.patternfly.org/components/navigation',
  Breadcrumb: 'https://www.patternfly.org/components/breadcrumb',
  Pagination: 'https://www.patternfly.org/components/pagination',
  EmptyState: 'https://www.patternfly.org/components/empty-state',
  Form: 'https://www.patternfly.org/components/forms/form',
  Checkbox: 'https://www.patternfly.org/components/forms/checkbox',
  Radio: 'https://www.patternfly.org/components/forms/radio',
  Switch: 'https://www.patternfly.org/components/forms/switch',
  Dropdown: 'https://www.patternfly.org/components/menus/dropdown',
  Badge: 'https://www.patternfly.org/components/badge',
  Label: 'https://www.patternfly.org/components/label',
  Chip: 'https://www.patternfly.org/components/chip',
  Toolbar: 'https://www.patternfly.org/components/toolbar',
  Menu: 'https://www.patternfly.org/components/menus/menu',
  List: 'https://www.patternfly.org/components/list',
  DataList: 'https://www.patternfly.org/components/data-list',
  DescriptionList: 'https://www.patternfly.org/components/description-list',
  Popover: 'https://www.patternfly.org/components/popover',
  Tooltip: 'https://www.patternfly.org/components/tooltip',
  Progress: 'https://www.patternfly.org/components/progress',
  Spinner: 'https://www.patternfly.org/components/spinner',
  Skeleton: 'https://www.patternfly.org/components/skeleton',
  Banner: 'https://www.patternfly.org/components/banner',
  NotificationDrawer: 'https://www.patternfly.org/components/notification-drawer',
  Accordion: 'https://www.patternfly.org/components/accordion',
  Panel: 'https://www.patternfly.org/components/panel',
  Avatar: 'https://www.patternfly.org/components/avatar',
  TreeView: 'https://www.patternfly.org/components/tree-view',
  SearchInput: 'https://www.patternfly.org/components/search-input',
  DatePicker: 'https://www.patternfly.org/components/date-and-time/date-picker',
  TimePicker: 'https://www.patternfly.org/components/date-and-time/time-picker',
} as const;

type PatternFlyComponentName = keyof typeof PATTERNFLY_COMPONENTS;

/**
 * Validates components from Gemini Vision analysis
 */
export class ComponentValidator {
  /**
   * Validate all components from the design
   */
  validate(components: ComponentAnalysis[]): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    if (components.length === 0) {
      issues.push({
        category: 'components',
        severity: 'info',
        message: 'No components detected in the design. This may indicate an issue with the screenshot or design.',
        docLink: 'https://www.patternfly.org/components/all-components',
        location: 'N/A'
      });
      return issues;
    }

    // Check each component
    components.forEach(component => {
      // Check if component is identified as PatternFly
      if (!component.isPatternFlyComponent) {
        issues.push({
          category: 'components',
          severity: 'warning',
          message: `Component "${component.name || component.type}" at ${component.location} does not appear to use a PatternFly component. Consider using PatternFly's ${this.suggestPatternFlyComponent(component.type)} component.`,
          docLink: this.getComponentDocLink(component.type),
          location: component.location
        });
      }

      // If a PatternFly component name is specified, validate it
      if (component.componentName) {
        const isValidPFComponent = this.isValidPatternFlyComponent(component.componentName);
        if (!isValidPFComponent) {
          issues.push({
            category: 'components',
            severity: 'info',
            message: `Component "${component.componentName}" at ${component.location} may not be a standard PatternFly component. Verify usage against PatternFly documentation.`,
            docLink: 'https://www.patternfly.org/components/all-components',
            location: component.location
          });
        }
      }

      // Check for component-specific issues in notes
      if (component.notes) {
        const noteIssues = this.parseComponentNotes(component);
        issues.push(...noteIssues);
      }
    });

    return issues;
  }

  /**
   * Check if a component name is a valid PatternFly component
   */
  private isValidPatternFlyComponent(componentName: string): boolean {
    return componentName in PATTERNFLY_COMPONENTS;
  }

  /**
   * Get documentation link for a component type
   */
  private getComponentDocLink(componentType: string): string {
    // Normalize component type to PascalCase for matching
    const normalized = this.normalizeComponentName(componentType);

    if (normalized in PATTERNFLY_COMPONENTS) {
      return PATTERNFLY_COMPONENTS[normalized as PatternFlyComponentName];
    }

    // Return general components page if no specific match
    return 'https://www.patternfly.org/components/all-components';
  }

  /**
   * Suggest a PatternFly component based on the component type
   */
  private suggestPatternFlyComponent(componentType: string): string {
    const normalized = componentType.toLowerCase();

    // Common mappings
    const suggestions: Record<string, string> = {
      'button': 'Button',
      'input': 'TextInput',
      'text input': 'TextInput',
      'textbox': 'TextInput',
      'dropdown': 'Dropdown',
      'select': 'Select',
      'card': 'Card',
      'table': 'Table',
      'tab': 'Tabs',
      'tabs': 'Tabs',
      'modal': 'Modal',
      'dialog': 'Modal',
      'alert': 'Alert',
      'notification': 'Alert',
      'form': 'Form',
      'checkbox': 'Checkbox',
      'radio': 'Radio',
      'toggle': 'Switch',
      'switch': 'Switch',
      'badge': 'Badge',
      'chip': 'Chip',
      'tag': 'Label',
      'label': 'Label',
      'menu': 'Menu',
      'navigation': 'Navigation',
      'nav': 'Navigation',
      'breadcrumb': 'Breadcrumb',
      'pagination': 'Pagination',
      'wizard': 'Wizard',
      'stepper': 'Wizard',
      'list': 'List',
      'tooltip': 'Tooltip',
      'popover': 'Popover',
      'progress': 'Progress',
      'loading': 'Spinner',
      'spinner': 'Spinner',
      'skeleton': 'Skeleton',
      'empty state': 'EmptyState',
      'toolbar': 'Toolbar',
      'accordion': 'Accordion',
      'panel': 'Panel',
      'date picker': 'DatePicker',
      'time picker': 'TimePicker',
    };

    return suggestions[normalized] || 'Button';
  }

  /**
   * Normalize component name to PascalCase
   */
  private normalizeComponentName(name: string): string {
    // Convert to PascalCase
    return name
      .split(/[\s-_]+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }

  /**
   * Parse component notes for potential issues
   */
  private parseComponentNotes(component: ComponentAnalysis): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const notes = component.notes?.toLowerCase() || '';

    // Check for common issues mentioned in notes
    if (notes.includes('inconsistent') || notes.includes('doesn\'t match')) {
      issues.push({
        category: 'components',
        severity: 'warning',
        message: `Component "${component.name || component.type}" at ${component.location}: ${component.notes}`,
        docLink: this.getComponentDocLink(component.componentName || component.type),
        location: component.location
      });
    }

    if (notes.includes('missing') || notes.includes('not found')) {
      issues.push({
        category: 'components',
        severity: 'error',
        message: `Component "${component.name || component.type}" at ${component.location} has missing elements: ${component.notes}`,
        docLink: this.getComponentDocLink(component.componentName || component.type),
        location: component.location
      });
    }

    if (notes.includes('custom') || notes.includes('non-standard')) {
      issues.push({
        category: 'components',
        severity: 'info',
        message: `Component "${component.name || component.type}" at ${component.location} appears to be custom. Consider using a standard PatternFly component if available.`,
        docLink: 'https://www.patternfly.org/components/all-components',
        location: component.location
      });
    }

    return issues;
  }
}

/**
 * Create and export a singleton instance
 */
export function createComponentValidator(): ComponentValidator {
  return new ComponentValidator();
}
