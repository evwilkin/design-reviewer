import '@patternfly/react-core/dist/styles/base.css';
import { useState } from 'react';
import {
  Page,
  PageSection,
  Title,
  Content,
  Stack,
  StackItem
} from '@patternfly/react-core';
import { PluginAnalyzer } from './components/PluginAnalyzer';
import { PatternFlyEvaluator } from './components/PatternFlyEvaluator';
import type { AnalysisResult } from './services/pluginApi';

function PluginApp() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
  };

  const handleBack = () => {
    setAnalysisResult(null);
  };

  return (
    <Page>
      <PageSection>
        <Content>
          <Stack hasGutter>
            <StackItem>
              <Title headingLevel="h1" size="xl">
                PatternFly Design Reviewer
              </Title>
              <p>Validate your Figma designs against PatternFly design system guidelines</p>
            </StackItem>

            <StackItem>
              {!analysisResult ? (
                <PluginAnalyzer onAnalysisComplete={handleAnalysisComplete} />
              ) : (
                <PatternFlyEvaluator analysisResult={analysisResult} onBack={handleBack} />
              )}
            </StackItem>
          </Stack>
        </Content>
      </PageSection>
    </Page>
  );
}

export default PluginApp;
