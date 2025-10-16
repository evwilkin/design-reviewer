import { useState } from 'react';
import {
  Card,
  CardBody,
  CardTitle,
  Button,
  Alert,
  Stack,
  StackItem,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Label,
  ProgressStep,
  ProgressStepper,
  ExpandableSection
} from '@patternfly/react-core';
import type { AnalysisResult } from '../services/pluginApi';
import { DesignSummary } from './DesignSummary';

// Get API URL from environment or use default
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface PatternFlyEvaluatorProps {
  analysisResult: AnalysisResult;
  onBack: () => void;
}

export const PatternFlyEvaluator: React.FC<PatternFlyEvaluatorProps> = ({
  analysisResult,
  onBack
}) => {
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const evaluationSteps = [
    { title: 'Fetching PatternFly Guidelines', description: 'Loading design system rules' },
    { title: 'Analyzing Colors', description: 'Comparing against PatternFly color tokens' },
    { title: 'Analyzing Typography', description: 'Validating font usage' },
    { title: 'Analyzing Components', description: 'Checking component patterns' },
    { title: 'Generating Report', description: 'Creating recommendations' }
  ];

  const handleEvaluate = async () => {
    setIsEvaluating(true);
    setError(null);
    setCurrentStep(0);

    try {
      // Step through evaluation process
      for (let i = 0; i < evaluationSteps.length; i++) {
        setCurrentStep(i);
        if (i < evaluationSteps.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      // Call backend API with analysisResult to get PatternFly evaluation
      const response = await fetch(`${API_URL}/api/validate/plugin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          colors: analysisResult.summary.colors,
          fonts: analysisResult.summary.fonts,
          components: analysisResult.summary.components,
          variables: analysisResult.summary.variables
        })
      });

      // Check content type to ensure we got JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error('Non-JSON response received:', {
          status: response.status,
          statusText: response.statusText,
          contentType,
          url: response.url,
          responsePreview: responseText.substring(0, 200)
        });
        throw new Error(
          `Server returned non-JSON response (${response.status} ${response.statusText}). ` +
          `This usually means the backend is not running at ${API_URL}. ` +
          `Please check that the backend server is running on port 3001.`
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Evaluation failed');
      }

      setEvaluation(data.result);
    } catch (err) {
      console.error('PatternFly evaluation error:', err);
      setError(err instanceof Error ? err.message : 'Evaluation failed');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <Stack hasGutter>
      <StackItem>
        <Button variant="link" onClick={onBack}>
          ← Back to Analysis
        </Button>
      </StackItem>

      <StackItem>
        <DesignSummary summary={analysisResult.summary} />
      </StackItem>

      {!evaluation && !isEvaluating && (
        <StackItem>
          <Card>
            <CardTitle>PatternFly Design System Evaluation</CardTitle>
            <CardBody>
              <Stack hasGutter>
                <StackItem>
                  <p>
                    Click the button below to evaluate this design against PatternFly design
                    system guidelines. We'll analyze:
                  </p>
                  <ul>
                    <li>Color token usage and consistency</li>
                    <li>Typography and font usage</li>
                    <li>Component patterns and best practices</li>
                    <li>Spacing and layout patterns</li>
                    <li>Accessibility considerations</li>
                  </ul>
                </StackItem>

                {error && (
                  <StackItem>
                    <Alert variant="danger" title="Evaluation Error" isInline>
                      {error}
                    </Alert>
                  </StackItem>
                )}

                <StackItem>
                  <Button variant="primary" onClick={handleEvaluate}>
                    Evaluate Against PatternFly Guidelines
                  </Button>
                </StackItem>
              </Stack>
            </CardBody>
          </Card>
        </StackItem>
      )}

      {isEvaluating && (
        <StackItem>
          <Card>
            <CardBody>
              <Stack hasGutter>
                <StackItem>
                  <h3>Evaluating Design...</h3>
                </StackItem>
                <StackItem>
                  <ProgressStepper isCenterAligned>
                    {evaluationSteps.map((step, idx) => (
                      <ProgressStep
                        key={idx}
                        variant={
                          idx < currentStep
                            ? 'success'
                            : idx === currentStep
                            ? 'info'
                            : 'pending'
                        }
                        isCurrent={idx === currentStep}
                        description={idx === currentStep ? step.description : ''}
                        aria-label={step.title}
                      >
                        {step.title}
                      </ProgressStep>
                    ))}
                  </ProgressStepper>
                </StackItem>
              </Stack>
            </CardBody>
          </Card>
        </StackItem>
      )}

      {evaluation && (
        <StackItem>
          <EvaluationResults evaluation={evaluation} />
        </StackItem>
      )}
    </Stack>
  );
};

// Individual Issue Component
const IssueItem: React.FC<{ issue: any }> = ({ issue }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <ExpandableSection
      toggleText={issue.title}
      onToggle={(_event, isOpen) => setIsExpanded(isOpen)}
      isExpanded={isExpanded}
      isIndented
    >
      <div style={{ fontSize: '0.875rem', padding: '8px' }}>
        <p style={{ marginBottom: '8px' }}><strong>Issue:</strong> {issue.description}</p>
        {issue.recommendation && (
          <p style={{ marginBottom: '8px' }}><strong>Fix:</strong> {issue.recommendation}</p>
        )}
        {issue.affectedElements && issue.affectedElements.length > 0 && (
          <div>
            <p style={{ marginBottom: '4px' }}><strong>Affected Elements:</strong></p>
            <ul style={{ marginLeft: '16px', marginTop: '4px' }}>
              {issue.affectedElements.slice(0, 10).map((el: string, i: number) => (
                <li key={i}><code style={{ fontSize: '0.75rem' }}>{el}</code></li>
              ))}
            </ul>
            {issue.affectedElements.length > 10 && (
              <p style={{ fontSize: '0.75rem', color: '#6a6e73', marginTop: '4px' }}>
                ...and {issue.affectedElements.length - 10} more
              </p>
            )}
          </div>
        )}
      </div>
    </ExpandableSection>
  );
};

const EvaluationResults: React.FC<{ evaluation: any }> = ({ evaluation }) => {
  const [isScoreExpanded, setIsScoreExpanded] = useState(true);
  const [isErrorsExpanded, setIsErrorsExpanded] = useState(false);
  const [isWarningsExpanded, setIsWarningsExpanded] = useState(false);
  const [isInfosExpanded, setIsInfosExpanded] = useState(false);

  // Group issues by severity
  const errors = evaluation.issues.filter((i: any) => i.severity === 'error');
  const warnings = evaluation.issues.filter((i: any) => i.severity === 'warning');
  const infos = evaluation.issues.filter((i: any) => i.severity === 'info');

  return (
    <Card isCompact>
      <CardTitle>Evaluation Results</CardTitle>
      <CardBody>
        {/* Score Section */}
        <ExpandableSection
          toggleText={`Score: ${evaluation.score}/100`}
          onToggle={(_event, isOpen) => setIsScoreExpanded(isOpen)}
          isExpanded={isScoreExpanded}
          isIndented
        >
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
              {evaluation.score}/100
            </div>
            <div style={{ marginTop: '8px' }}>
              <Label color={evaluation.score >= 80 ? 'green' : evaluation.score >= 60 ? 'orange' : 'red'}>
                {evaluation.score >= 80 ? 'Good' : evaluation.score >= 60 ? 'Needs Improvement' : 'Critical Issues'}
              </Label>
            </div>
          </div>

          <DescriptionList isCompact isHorizontal style={{ marginTop: '16px' }}>
            <DescriptionListGroup>
              <DescriptionListTerm>Colors</DescriptionListTerm>
              <DescriptionListDescription>
                {evaluation.details.colorCompliance}%
              </DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>Typography</DescriptionListTerm>
              <DescriptionListDescription>
                {evaluation.details.typographyCompliance}%
              </DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>Components</DescriptionListTerm>
              <DescriptionListDescription>
                {evaluation.details.componentCompliance}%
              </DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>Spacing</DescriptionListTerm>
              <DescriptionListDescription>
                {evaluation.details.spacingCompliance}%
              </DescriptionListDescription>
            </DescriptionListGroup>
          </DescriptionList>
        </ExpandableSection>

        {/* Errors Section */}
        {errors.length > 0 && (
          <ExpandableSection
            toggleText={`🔴 Errors (${errors.length})`}
            onToggle={(_event, isOpen) => setIsErrorsExpanded(isOpen)}
            isExpanded={isErrorsExpanded}
            isIndented
          >
            <Stack hasGutter>
              {errors.map((issue: any, idx: number) => (
                <StackItem key={idx}>
                  <IssueItem issue={issue} />
                </StackItem>
              ))}
            </Stack>
          </ExpandableSection>
        )}

        {/* Warnings Section */}
        {warnings.length > 0 && (
          <ExpandableSection
            toggleText={`⚠️ Warnings (${warnings.length})`}
            onToggle={(_event, isOpen) => setIsWarningsExpanded(isOpen)}
            isExpanded={isWarningsExpanded}
            isIndented
          >
            <Stack hasGutter>
              {warnings.map((issue: any, idx: number) => (
                <StackItem key={idx}>
                  <IssueItem issue={issue} />
                </StackItem>
              ))}
            </Stack>
          </ExpandableSection>
        )}

        {/* Info Section */}
        {infos.length > 0 && (
          <ExpandableSection
            toggleText={`ℹ️ Info (${infos.length})`}
            onToggle={(_event, isOpen) => setIsInfosExpanded(isOpen)}
            isExpanded={isInfosExpanded}
            isIndented
          >
            <Stack hasGutter>
              {infos.map((issue: any, idx: number) => (
                <StackItem key={idx}>
                  <IssueItem issue={issue} />
                </StackItem>
              ))}
            </Stack>
          </ExpandableSection>
        )}
      </CardBody>
    </Card>
  );
};
