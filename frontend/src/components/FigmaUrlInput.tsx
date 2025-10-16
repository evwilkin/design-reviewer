import { useState } from 'react';
import {
  FormGroup,
  TextInput,
  Button,
  Alert,
  AlertActionCloseButton,
  Spinner,
  Card,
  CardBody,
  Content
} from '@patternfly/react-core';
import { ExternalLinkAltIcon } from '@patternfly/react-icons';

interface FigmaUrlInputProps {
  onValidationStart: () => void;
  onValidationComplete: (result: any) => void;
  onValidationError: (error: string) => void;
}

export const FigmaUrlInput: React.FC<FigmaUrlInputProps> = ({
  onValidationStart,
  onValidationComplete,
  onValidationError
}) => {
  const [figmaUrl, setFigmaUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const validateFigmaUrl = (url: string): boolean => {
    // Figma URLs look like:
    // https://www.figma.com/file/{file-id}/{file-name}
    // https://www.figma.com/design/{file-id}/{file-name}
    const figmaUrlPattern = /^https:\/\/(www\.)?figma\.com\/(file|design)\/[a-zA-Z0-9]+\/.+/;
    return figmaUrlPattern.test(url);
  };

  const handleValidate = async () => {
    if (!figmaUrl.trim()) {
      setValidationError('Please enter a Figma URL');
      return;
    }

    if (!validateFigmaUrl(figmaUrl)) {
      setValidationError('Invalid Figma URL format. Please enter a valid Figma file or design URL.');
      return;
    }

    setIsLoading(true);
    setValidationError(null);
    onValidationStart();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000); // 90 second timeout (Figma might take longer)

      const response = await fetch(`${API_URL}/api/validate/figma`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ figmaUrl }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = 'Validation failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;

          // Provide helpful error messages
          if (response.status === 500 && errorMessage.includes('API key')) {
            errorMessage = 'Figma API access is not configured on the server. Please contact your administrator.';
          } else if (response.status === 400) {
            errorMessage = `Invalid request: ${errorMessage}`;
          } else if (response.status === 404) {
            errorMessage = 'Figma file not found. Please check the URL and make sure the file is accessible.';
          } else if (response.status === 403) {
            errorMessage = 'Access denied. Please make sure the Figma file is publicly accessible or shared with the appropriate permissions.';
          }
        } catch (e) {
          // If error response is not JSON
          errorMessage = `Server error (${response.status}): ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error('Validation was not successful. Please try again.');
      }

      onValidationComplete(data);
    } catch (error: any) {
      console.error('Validation error:', error);

      let errorMessage = 'Failed to validate Figma design. Please try again.';

      if (error.name === 'AbortError') {
        errorMessage = 'Request timed out. Figma file may be too large or the server is busy. Please try again.';
      } else if (error.message) {
        errorMessage = error.message;
      } else if (!navigator.onLine) {
        errorMessage = 'No internet connection. Please check your network and try again.';
      }

      setValidationError(errorMessage);
      onValidationError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardBody>
        <Content>
          <h2>Validate Figma Design</h2>
          <p style={{ marginBottom: '1rem' }}>
            Enter a Figma file or design URL to validate it against PatternFly design system standards.
          </p>
          <div style={{ fontSize: '0.875rem', color: '#6a6e73', marginBottom: '1rem' }}>
            <strong>URL format:</strong> https://www.figma.com/file/FILE_ID/FILE_NAME<br />
            <strong>Requirements:</strong> File must be publicly accessible or shared<br />
            <strong>Analysis time:</strong> May take 30-60 seconds depending on design complexity
          </div>
        </Content>

        {validationError && (
          <Alert
            variant="danger"
            title="Validation Error"
            actionClose={<AlertActionCloseButton onClose={() => setValidationError(null)} />}
            style={{ marginBottom: '1rem' }}
          >
            {validationError}
          </Alert>
        )}

        <FormGroup
          label="Figma URL"
          isRequired
          fieldId="figma-url-input"
        >
          <TextInput
            isRequired
            type="url"
            id="figma-url-input"
            name="figma-url"
            placeholder="https://www.figma.com/file/..."
            value={figmaUrl}
            onChange={(_event, value) => {
              setFigmaUrl(value);
              setValidationError(null);
            }}
            isDisabled={isLoading}
          />
        </FormGroup>

        <div style={{ marginTop: '1rem' }}>
          <Button
            variant="primary"
            onClick={handleValidate}
            isDisabled={!figmaUrl.trim() || isLoading}
            icon={isLoading ? <Spinner size="md" /> : <ExternalLinkAltIcon />}
          >
            {isLoading ? 'Analyzing...' : 'Validate Figma Design'}
          </Button>
        </div>

        {isLoading && (
          <div style={{ marginTop: '1rem' }}>
            <Content>
              <p>
                <Spinner size="sm" /> Fetching design from Figma and analyzing with AI...
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6a6e73' }}>
                This may take 30-90 seconds depending on the complexity of your Figma file.
              </p>
            </Content>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
