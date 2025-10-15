import '@patternfly/react-core/dist/styles/base.css';
import { useEffect, useState } from 'react';
import {
  Page,
  PageSection,
  Title,
  Content,
  Alert,
  Spinner
} from '@patternfly/react-core';
import { healthCheck } from './services/api';
import { DesignUploader } from './components/DesignUploader';
import { ValidationResults } from './components/ValidationResults';

function App() {
  const [backendStatus, setBackendStatus] = useState<'loading' | 'connected' | 'error'>('loading');
  const [backendMessage, setBackendMessage] = useState('');
  const [validationResult, setValidationResult] = useState<any | null>(null);
  const [mockMode, setMockMode] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const health = await healthCheck();
        setBackendStatus('connected');
        setBackendMessage(`Backend connected: ${health.service}`);
      } catch (error) {
        setBackendStatus('error');
        setBackendMessage('Unable to connect to backend. Make sure the backend server is running.');
      }
    };

    checkBackend();
  }, []);

  const handleValidationStart = () => {
    setIsValidating(true);
    setValidationResult(null);
  };

  const handleValidationComplete = (data: any) => {
    setValidationResult(data.result);
    setMockMode(data.metadata?.mockMode || false);
    setIsValidating(false);
  };

  const handleValidationError = (error: string) => {
    setIsValidating(false);
    // Error is already shown in DesignUploader component
  };

  const handleReset = () => {
    setValidationResult(null);
  };

  return (
    <Page>
      <PageSection>
        <Content>
          <Title headingLevel="h1" size="2xl">PatternFly Design Reviewer</Title>
          <p>
            Validate your designs against PatternFly design system rules and best practices
          </p>
        </Content>
      </PageSection>

      <PageSection>
        {backendStatus === 'loading' && (
          <Alert variant="info" title="Connecting to backend..." isInline>
            <Spinner size="md" />
          </Alert>
        )}

        {backendStatus === 'error' && (
          <Alert variant="danger" title="Connection Error" isInline>
            {backendMessage}
          </Alert>
        )}
      </PageSection>

      <PageSection>
        {!validationResult && backendStatus === 'connected' && (
          <DesignUploader
            onValidationStart={handleValidationStart}
            onValidationComplete={handleValidationComplete}
            onValidationError={handleValidationError}
          />
        )}

        {validationResult && (
          <ValidationResults
            result={validationResult}
            onReset={handleReset}
            mockMode={mockMode}
          />
        )}
      </PageSection>
    </Page>
  );
}

export default App;
