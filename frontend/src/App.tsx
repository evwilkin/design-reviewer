import '@patternfly/react-core/dist/styles/base.css';
import { useEffect, useState } from 'react';
import {
  Page,
  PageSection,
  Title,
  Content,
  Alert,
  Spinner,
  Tabs,
  Tab,
  TabTitleText
} from '@patternfly/react-core';
import { healthCheck } from './services/api';
import { DesignUploader } from './components/DesignUploader';
import { FigmaUrlInput } from './components/FigmaUrlInput';
import { ValidationResults } from './components/ValidationResults';

function App() {
  const [backendStatus, setBackendStatus] = useState<'loading' | 'connected' | 'error'>('loading');
  const [backendMessage, setBackendMessage] = useState('');
  const [validationResult, setValidationResult] = useState<any | null>(null);
  const [mockMode, setMockMode] = useState(false);
  const [activeTabKey, setActiveTabKey] = useState<string | number>(0);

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
    setValidationResult(null);
  };

  const handleValidationComplete = (data: any) => {
    setValidationResult(data.result);
    setMockMode(data.metadata?.mockMode || false);
  };

  const handleValidationError = () => {
    // Error is already shown in DesignUploader component
  };

  const handleReset = () => {
    setValidationResult(null);
  };

  const handleTabSelect = (_event: React.MouseEvent<HTMLElement, MouseEvent>, tabIndex: string | number) => {
    setActiveTabKey(tabIndex);
    setValidationResult(null); // Clear results when switching tabs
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
          <Tabs
            activeKey={activeTabKey}
            onSelect={handleTabSelect}
            aria-label="Validation input options"
          >
            <Tab eventKey={0} title={<TabTitleText>Upload Screenshot</TabTitleText>}>
              <div style={{ paddingTop: '1.5rem' }}>
                <DesignUploader
                  onValidationStart={handleValidationStart}
                  onValidationComplete={handleValidationComplete}
                  onValidationError={handleValidationError}
                />
              </div>
            </Tab>
            <Tab eventKey={1} title={<TabTitleText>Figma URL</TabTitleText>}>
              <div style={{ paddingTop: '1.5rem' }}>
                <FigmaUrlInput
                  onValidationStart={handleValidationStart}
                  onValidationComplete={handleValidationComplete}
                  onValidationError={handleValidationError}
                />
              </div>
            </Tab>
          </Tabs>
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
