import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Gemini Vision Service
 *
 * Analyzes design screenshots using Google's Gemini Vision API to identify:
 * - UI components and their PatternFly compliance
 * - Layout and spacing measurements
 * - Color usage and token adherence
 * - Typography hierarchy and usage
 * - Accessibility issues
 */

export interface GeminiVisionAnalysis {
  components: ComponentAnalysis[];
  layout: LayoutAnalysis;
  colors: ColorAnalysis;
  typography: TypographyAnalysis;
  accessibility: AccessibilityAnalysis;
  rawResponse?: string;
}

export interface ComponentAnalysis {
  type: string;
  name?: string;
  location: string;
  isPatternFlyComponent: boolean;
  componentName?: string; // PatternFly component name if identified
  notes?: string;
}

export interface LayoutAnalysis {
  spacing: {
    isUsingSpacerTokens: boolean;
    spacingIssues: string[];
  };
  alignment: {
    isProperlyAligned: boolean;
    alignmentIssues: string[];
  };
  grid: {
    isUsingGrid: boolean;
    gridNotes?: string;
  };
}

export interface ColorAnalysis {
  colors: {
    hex: string;
    isPatternFlyToken: boolean;
    tokenName?: string;
    usage: string;
  }[];
  colorIssues: string[];
}

export interface TypographyAnalysis {
  fonts: {
    family: string;
    isPatternFly: boolean;
    usage: string;
  }[];
  hierarchy: {
    isProper: boolean;
    issues: string[];
  };
}

export interface AccessibilityAnalysis {
  contrastIssues: string[];
  labelingIssues: string[];
  keyboardNavigationConcerns: string[];
  ariaIssues: string[];
}

export class GeminiVisionService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GOOGLE_GEMINI_API_KEY is not set in environment variables');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    // Using Gemini 1.5 Pro for vision capabilities
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
  }

  /**
   * Analyzes a design screenshot for PatternFly compliance
   * @param imageBuffer - Image data as Buffer or base64 string
   * @param mimeType - Image MIME type (e.g., 'image/png', 'image/jpeg')
   * @returns Structured analysis of the design
   */
  async analyzeDesignScreenshot(
    imageBuffer: Buffer | string,
    mimeType: string = 'image/png'
  ): Promise<GeminiVisionAnalysis> {
    try {
      // Convert buffer to base64 if needed
      const base64Image = typeof imageBuffer === 'string'
        ? imageBuffer
        : imageBuffer.toString('base64');

      const imagePart = {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      };

      const prompt = this.buildPatternFlyAnalysisPrompt();

      const result = await this.model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const text = response.text();

      // Parse the JSON response from Gemini
      const analysis = this.parseGeminiResponse(text);

      return {
        ...analysis,
        rawResponse: text
      };
    } catch (error) {
      console.error('Error analyzing design screenshot:', error);
      throw new Error(`Gemini Vision API error: ${error}`);
    }
  }

  /**
   * Builds a comprehensive prompt for PatternFly design analysis
   */
  private buildPatternFlyAnalysisPrompt(): string {
    return `You are a PatternFly design system expert analyzing a UI design screenshot.

Your task is to analyze this design and provide a detailed assessment of its adherence to PatternFly design system best practices.

Please analyze the following aspects and return your response as valid JSON matching this structure:

{
  "components": [
    {
      "type": "button|input|card|table|navigation|etc",
      "name": "descriptive name",
      "location": "where in the UI",
      "isPatternFlyComponent": boolean,
      "componentName": "PatternFly component name if identified (e.g., Button, TextInput, Card)",
      "notes": "observations about this component"
    }
  ],
  "layout": {
    "spacing": {
      "isUsingSpacerTokens": boolean,
      "spacingIssues": ["issue 1", "issue 2"]
    },
    "alignment": {
      "isProperlyAligned": boolean,
      "alignmentIssues": ["issue 1"]
    },
    "grid": {
      "isUsingGrid": boolean,
      "gridNotes": "observations about grid usage"
    }
  },
  "colors": {
    "colors": [
      {
        "hex": "#color",
        "isPatternFlyToken": boolean,
        "tokenName": "token name if identified (e.g., --pf-v5-global-primary-color--100)",
        "usage": "where this color is used"
      }
    ],
    "colorIssues": ["issue 1"]
  },
  "typography": {
    "fonts": [
      {
        "family": "font family name",
        "isPatternFly": boolean,
        "usage": "where used"
      }
    ],
    "hierarchy": {
      "isProper": boolean,
      "issues": ["issue 1"]
    }
  },
  "accessibility": {
    "contrastIssues": ["contrast issue 1"],
    "labelingIssues": ["labeling issue 1"],
    "keyboardNavigationConcerns": ["navigation concern 1"],
    "ariaIssues": ["aria issue 1"]
  }
}

Analysis Guidelines:

1. **Components**: Identify all UI components. For each, determine if it matches a PatternFly component pattern.
   - Common PatternFly components: Button, TextInput, Select, Card, Table, Tabs, Navigation, Alert, Modal, Wizard, etc.
   - Note variants: primary/secondary buttons, different input types, card layouts, etc.

2. **Layout & Spacing**: PatternFly uses spacer tokens (8px base):
   - --pf-v5-global-spacer--xs (4px)
   - --pf-v5-global-spacer--sm (8px)
   - --pf-v5-global-spacer--md (16px)
   - --pf-v5-global-spacer--lg (24px)
   - --pf-v5-global-spacer--xl (32px)
   - Check if spacing appears to follow this system

3. **Colors**: PatternFly has specific color palettes:
   - Primary: #0066CC (blue)
   - Secondary: #6A6E73 (gray)
   - Success: #3E8635 (green)
   - Warning: #F0AB00 (gold)
   - Danger: #C9190B (red)
   - Info: #2B9AF3 (light blue)
   - Look for these or similar colors

4. **Typography**: PatternFly uses Red Hat font families:
   - Red Hat Display (headings)
   - Red Hat Text (body)
   - RedHatMono (code)
   - Check for proper hierarchy (h1 > h2 > h3, etc.)

5. **Accessibility**:
   - Contrast ratios: Text should meet WCAG AA (4.5:1 for normal text, 3:1 for large text)
   - Form labels: All inputs should have visible labels
   - Interactive elements: Should be clearly identifiable
   - Focus indicators: Should be visible

Return ONLY valid JSON, no additional text before or after.`;
  }

  /**
   * Parses the JSON response from Gemini
   */
  private parseGeminiResponse(text: string): Omit<GeminiVisionAnalysis, 'rawResponse'> {
    try {
      // Remove markdown code blocks if present
      let jsonText = text.trim();
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?$/g, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/```\n?/g, '');
      }

      const parsed = JSON.parse(jsonText);

      // Validate structure
      if (!parsed.components || !parsed.layout || !parsed.colors || !parsed.typography || !parsed.accessibility) {
        throw new Error('Invalid response structure from Gemini');
      }

      return parsed;
    } catch (error) {
      console.error('Error parsing Gemini response:', error);
      console.error('Response text:', text);

      // Return a fallback structure
      return {
        components: [],
        layout: {
          spacing: { isUsingSpacerTokens: false, spacingIssues: [] },
          alignment: { isProperlyAligned: false, alignmentIssues: [] },
          grid: { isUsingGrid: false }
        },
        colors: {
          colors: [],
          colorIssues: ['Failed to parse Gemini response']
        },
        typography: {
          fonts: [],
          hierarchy: { isProper: false, issues: ['Failed to parse Gemini response'] }
        },
        accessibility: {
          contrastIssues: [],
          labelingIssues: [],
          keyboardNavigationConcerns: [],
          ariaIssues: []
        }
      };
    }
  }

  /**
   * Simple health check for the Gemini API connection
   */
  async healthCheck(): Promise<boolean> {
    try {
      const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
      return !!apiKey;
    } catch (error) {
      return false;
    }
  }
}

/**
 * Create and export a singleton instance
 */
export function createGeminiVisionService(): GeminiVisionService {
  return new GeminiVisionService();
}
