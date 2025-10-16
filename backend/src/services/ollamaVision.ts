import { Ollama } from 'ollama';
import dotenv from 'dotenv';
import type { GeminiVisionAnalysis } from './geminiVision';

dotenv.config();

/**
 * Ollama Vision Service
 *
 * Analyzes design screenshots using local LLaVA model via Ollama to identify:
 * - UI components and their PatternFly compliance
 * - Layout and spacing measurements
 * - Color usage and token adherence
 * - Typography hierarchy and usage
 * - Accessibility issues
 *
 * Uses the same interface as Gemini Vision for drop-in replacement
 */

export class OllamaVisionService {
  private ollama: Ollama;
  private model: string;

  constructor() {
    const ollamaUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || 'llava:13b';

    this.ollama = new Ollama({ host: ollamaUrl });
    this.model = model;

    console.log(`📸 Ollama Vision Service initialized`);
    console.log(`   Model: ${this.model}`);
    console.log(`   API: ${ollamaUrl}`);
  }

  /**
   * Analyzes a design screenshot for PatternFly compliance using local LLaVA model
   * @param imageBuffer - Image data as Buffer or base64 string
   * @param mimeType - Image MIME type (e.g., 'image/png', 'image/jpeg')
   * @returns Structured analysis of the design
   */
  async analyzeDesignScreenshot(
    imageBuffer: Buffer | string,
    mimeType: string = 'image/png'
  ): Promise<GeminiVisionAnalysis> {
    try {
      console.log('\n🤖 Analyzing with Ollama LLaVA...');
      console.log(`   Model: ${this.model}`);

      const startTime = Date.now();

      // Convert buffer to base64 if needed
      const base64Image = typeof imageBuffer === 'string'
        ? imageBuffer
        : imageBuffer.toString('base64');

      const prompt = this.buildPatternFlyAnalysisPrompt();

      console.log('   Sending request to Ollama...');

      // Call Ollama API with vision capabilities
      const response = await this.ollama.generate({
        model: this.model,
        prompt: prompt,
        images: [base64Image],
        stream: false,
        options: {
          temperature: 0.1,  // Low temperature for more consistent analysis
          num_predict: 2048, // Allow longer responses for detailed analysis
        }
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`   ✅ Ollama analysis complete (${duration}s)`);

      const text = response.response;

      // Parse the JSON response from Ollama
      const analysis = this.parseOllamaResponse(text);

      return {
        ...analysis,
        rawResponse: text
      };
    } catch (error: any) {
      console.error('   ❌ Ollama Vision error:', error.message || error);
      throw new Error(`Ollama Vision error: ${error.message || error}`);
    }
  }

  /**
   * Builds a comprehensive prompt for PatternFly design analysis
   * Same prompt structure as Gemini Vision for consistency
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
    "colorIssues": ["issue 1", "issue 2"]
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
    "contrastIssues": ["issue 1"],
    "labelingIssues": ["issue 1"],
    "keyboardNavigationConcerns": ["concern 1"],
    "ariaIssues": ["issue 1"]
  }
}

IMPORTANT:
- Return ONLY valid JSON, no markdown code blocks or extra text
- Be specific and thorough in your analysis
- Identify specific PatternFly components when you see them
- Check spacing against PatternFly's 8px base system
- Look for PatternFly colors: #0066CC (primary), #3E8635 (success), #C9190B (danger), #F0AB00 (warning)
- Check for PatternFly fonts: Red Hat Display, Red Hat Text, RedHatMono
- Note any accessibility issues (contrast, labeling, focus indicators)`;
  }

  /**
   * Parses the Ollama response and extracts structured analysis
   */
  private parseOllamaResponse(text: string): Omit<GeminiVisionAnalysis, 'rawResponse'> {
    try {
      // Remove markdown code blocks if present
      let jsonText = text.trim();

      // Check for markdown code blocks
      if (jsonText.startsWith('```')) {
        const match = jsonText.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
        if (match) {
          jsonText = match[1].trim();
        }
      }

      // Parse JSON
      const parsed = JSON.parse(jsonText);

      // Validate and return with proper structure
      return {
        components: parsed.components || [],
        layout: {
          spacing: {
            isUsingSpacerTokens: parsed.layout?.spacing?.isUsingSpacerTokens ?? false,
            spacingIssues: parsed.layout?.spacing?.spacingIssues || []
          },
          alignment: {
            isProperlyAligned: parsed.layout?.alignment?.isProperlyAligned ?? false,
            alignmentIssues: parsed.layout?.alignment?.alignmentIssues || []
          },
          grid: {
            isUsingGrid: parsed.layout?.grid?.isUsingGrid ?? false,
            gridNotes: parsed.layout?.grid?.gridNotes || ''
          }
        },
        colors: {
          colors: parsed.colors?.colors || [],
          colorIssues: parsed.colors?.colorIssues || []
        },
        typography: {
          fonts: parsed.typography?.fonts || [],
          hierarchy: {
            isProper: parsed.typography?.hierarchy?.isProper ?? false,
            issues: parsed.typography?.hierarchy?.issues || []
          }
        },
        accessibility: {
          contrastIssues: parsed.accessibility?.contrastIssues || [],
          labelingIssues: parsed.accessibility?.labelingIssues || [],
          keyboardNavigationConcerns: parsed.accessibility?.keyboardNavigationConcerns || [],
          ariaIssues: parsed.accessibility?.ariaIssues || []
        }
      };
    } catch (error) {
      console.error('   ❌ Error parsing Ollama response:', error);
      console.error('   Response text:', text);

      // Return minimal valid structure if parsing fails
      return {
        components: [],
        layout: {
          spacing: { isUsingSpacerTokens: false, spacingIssues: ['Failed to parse analysis'] },
          alignment: { isProperlyAligned: false, alignmentIssues: [] },
          grid: { isUsingGrid: false, gridNotes: '' }
        },
        colors: {
          colors: [],
          colorIssues: ['Failed to parse color analysis']
        },
        typography: {
          fonts: [],
          hierarchy: { isProper: false, issues: ['Failed to parse typography analysis'] }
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
   * Health check - verifies Ollama is running and model is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      const models = await this.ollama.list();
      const modelExists = models.models.some(m => m.name === this.model);

      if (!modelExists) {
        console.error(`❌ Model ${this.model} not found in Ollama`);
        console.error(`   Available models:`, models.models.map(m => m.name).join(', '));
        return false;
      }

      console.log(`✅ Ollama health check passed - ${this.model} is available`);
      return true;
    } catch (error) {
      console.error('❌ Ollama health check failed:', error);
      return false;
    }
  }
}

/**
 * Factory function to create Ollama vision service
 */
export function createOllamaVisionService(): OllamaVisionService {
  return new OllamaVisionService();
}
