import { useState } from 'react';
import {
  Card,
  CardBody,
  Button,
  Alert,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Stack,
  StackItem
} from '@patternfly/react-core';
import { analyzeDesign } from '../services/pluginApi';
import type { AnalysisResult } from '../services/pluginApi';

interface PluginAnalyzerProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
}

export const PluginAnalyzer: React.FC<PluginAnalyzerProps> = ({ onAnalysisComplete }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeDesign();
      onAnalysisComplete(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardBody>
        <Stack hasGutter>
          <StackItem>
            <h3>Analyze Current Design</h3>
            <p>
              Select one or more layers in Figma, or analyze the entire page if nothing is selected.
              This will extract design tokens, components, and variables for PatternFly validation.
            </p>
          </StackItem>

          {error && (
            <StackItem>
              <Alert variant="danger" title="Analysis Error" isInline>
                {error}
              </Alert>
            </StackItem>
          )}

          <StackItem>
            <Button
              variant="primary"
              onClick={handleAnalyze}
              isLoading={isAnalyzing}
              isDisabled={isAnalyzing}
            >
              {isAnalyzing ? 'Analyzing Design...' : 'Analyze Design'}
            </Button>
          </StackItem>

          <StackItem>
            <Alert variant="info" title="What will be extracted?" isInline>
              <DescriptionList isCompact>
                <DescriptionListGroup>
                  <DescriptionListTerm>Colors</DescriptionListTerm>
                  <DescriptionListDescription>
                    All fill and stroke colors from your design
                  </DescriptionListDescription>
                </DescriptionListGroup>
                <DescriptionListGroup>
                  <DescriptionListTerm>Typography</DescriptionListTerm>
                  <DescriptionListDescription>
                    Font families, sizes, weights, and text styles
                  </DescriptionListDescription>
                </DescriptionListGroup>
                <DescriptionListGroup>
                  <DescriptionListTerm>Spacing</DescriptionListTerm>
                  <DescriptionListDescription>
                    Auto-layout padding and gap values
                  </DescriptionListDescription>
                </DescriptionListGroup>
                <DescriptionListGroup>
                  <DescriptionListTerm>Components</DescriptionListTerm>
                  <DescriptionListDescription>
                    Component instances and their properties
                  </DescriptionListDescription>
                </DescriptionListGroup>
                <DescriptionListGroup>
                  <DescriptionListTerm>Variables</DescriptionListTerm>
                  <DescriptionListDescription>
                    Bound variables and their collections
                  </DescriptionListDescription>
                </DescriptionListGroup>
              </DescriptionList>
            </Alert>
          </StackItem>
        </Stack>
      </CardBody>
    </Card>
  );
};
