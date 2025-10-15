/**
 * Shared TypeScript types for the backend
 */

export type MCPTransportType = 'stdio' | 'http';

export interface MCPServerConfigBase {
  name: string;
  type: MCPTransportType;
}

export interface MCPStdioConfig extends MCPServerConfigBase {
  type: 'stdio';
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export interface MCPHttpConfig extends MCPServerConfigBase {
  type: 'http';
  url: string;
  headers?: Record<string, string>;
}

export type MCPServerConfig = MCPStdioConfig | MCPHttpConfig;

export interface DesignValidationRequest {
  type: 'screenshot' | 'figma';
  data: string; // base64 image or Figma URL
}

export interface ValidationIssue {
  category: 'components' | 'layout' | 'colors' | 'typography' | 'accessibility';
  severity: 'error' | 'warning' | 'info';
  message: string;
  docLink: string;
  location?: string;
}

export interface PositiveFeedback {
  category: string;
  message: string;
  docLink: string;
}

export interface ValidationResult {
  summary: {
    overallScore: number;
    totalIssues: number;
    issuesByCategory: Record<string, number>;
    issuesBySeverity: Record<string, number>;
  };
  positives: PositiveFeedback[];
  issues: ValidationIssue[];
}
