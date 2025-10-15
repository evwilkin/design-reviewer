/**
 * Mock Gemini Vision Service for Testing
 *
 * Returns realistic mock data when GOOGLE_GEMINI_API_KEY is not set.
 * This allows testing the full validation flow without an API key.
 */

import { GeminiVisionAnalysis } from './geminiVision';

export function createMockGeminiAnalysis(): GeminiVisionAnalysis {
  return {
    components: [
      {
        type: 'button',
        name: 'Primary Button',
        location: 'Top navigation bar',
        isPatternFlyComponent: true,
        componentName: 'Button',
        notes: 'Appears to use PatternFly primary button styling'
      },
      {
        type: 'card',
        name: 'Data Card',
        location: 'Main content area',
        isPatternFlyComponent: true,
        componentName: 'Card',
        notes: 'Standard card layout with proper spacing'
      },
      {
        type: 'input',
        name: 'Search Input',
        location: 'Top right corner',
        isPatternFlyComponent: false,
        notes: 'Custom input field, not using PatternFly TextInput component'
      },
      {
        type: 'navigation',
        name: 'Main Navigation',
        location: 'Left sidebar',
        isPatternFlyComponent: true,
        componentName: 'Navigation',
        notes: 'Vertical navigation with proper hierarchy'
      }
    ],
    layout: {
      spacing: {
        isUsingSpacerTokens: true,
        spacingIssues: []
      },
      alignment: {
        isProperlyAligned: true,
        alignmentIssues: []
      },
      grid: {
        isUsingGrid: true,
        gridNotes: 'Uses a responsive grid system'
      }
    },
    colors: {
      colors: [
        {
          hex: '#0066CC',
          isPatternFlyToken: true,
          tokenName: '--pf-v5-global-primary-color--100',
          usage: 'Primary buttons and links'
        },
        {
          hex: '#FF5733',
          isPatternFlyToken: false,
          usage: 'Custom accent color'
        },
        {
          hex: '#3E8635',
          isPatternFlyToken: true,
          tokenName: '--pf-v5-global-success-color--100',
          usage: 'Success states'
        }
      ],
      colorIssues: [
        'Custom color #FF5733 used for accents. Consider using PatternFly danger or warning color tokens instead.'
      ]
    },
    typography: {
      fonts: [
        {
          family: 'Red Hat Display',
          isPatternFly: true,
          usage: 'Headings and titles'
        },
        {
          family: 'Red Hat Text',
          isPatternFly: true,
          usage: 'Body text and labels'
        }
      ],
      hierarchy: {
        isProper: true,
        issues: []
      }
    },
    accessibility: {
      contrastIssues: [
        'Button with #FF5733 background may not meet WCAG AA contrast requirements with white text.'
      ],
      labelingIssues: [],
      keyboardNavigationConcerns: [],
      ariaIssues: [
        'Search input missing aria-label attribute for screen readers.'
      ]
    },
    rawResponse: 'Mock response - GOOGLE_GEMINI_API_KEY not configured'
  };
}

/**
 * Mock Gemini Vision Service Class
 * Simulates the real GeminiVisionService interface
 */
export class MockGeminiVisionService {
  async analyzeDesignScreenshot(
    imageBuffer: Buffer | string,
    mimeType: string = 'image/png'
  ): Promise<GeminiVisionAnalysis> {
    console.log('\n🧪 MOCK MODE: Using simulated Gemini Vision analysis');
    console.log(`   Received ${typeof imageBuffer === 'string' ? 'base64' : 'buffer'} image`);
    console.log(`   MIME type: ${mimeType}`);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    return createMockGeminiAnalysis();
  }

  async healthCheck(): Promise<boolean> {
    return true; // Mock is always "healthy"
  }
}

export function createMockGeminiVisionService(): MockGeminiVisionService {
  return new MockGeminiVisionService();
}
