import { useState } from 'react';
import {
  FileUpload,
  Button,
  Alert,
  AlertActionCloseButton,
  Spinner,
  Card,
  CardBody,
  Content
} from '@patternfly/react-core';
import { UploadIcon } from '@patternfly/react-icons';

interface DesignUploaderProps {
  onValidationStart: () => void;
  onValidationComplete: (result: any) => void;
  onValidationError: (error: string) => void;
}

export const DesignUploader: React.FC<DesignUploaderProps> = ({
  onValidationStart,
  onValidationComplete,
  onValidationError
}) => {
  const [filename, setFilename] = useState('');
  const [fileData, setFileData] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const handleFileInputChange = async (
    _event: React.FormEvent<HTMLInputElement>,
    file: File
  ) => {
    setFilename(file.name);
    setFileData(file);
    setUploadError(null);
  };

  const handleClear = () => {
    setFilename('');
    setFileData(null);
    setUploadError(null);
  };

  const handleUpload = async () => {
    if (!fileData) {
      setUploadError('Please select a file first');
      return;
    }

    const file = fileData;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (PNG, JPEG, etc.)');
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setUploadError(`File size is ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum allowed is 10MB.`);
      return;
    }

    setIsLoading(true);
    setUploadError(null);
    onValidationStart();

    try {
      const formData = new FormData();
      formData.append('screenshot', file);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

      const response = await fetch(`${API_URL}/api/validate`, {
        method: 'POST',
        body: formData,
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
            errorMessage = 'Google Gemini API key is not configured on the server. Please contact your administrator.';
          } else if (response.status === 400) {
            errorMessage = `Invalid request: ${errorMessage}`;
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

      onValidationComplete(data.result);
    } catch (error: any) {
      console.error('Validation error:', error);

      let errorMessage = 'Failed to validate design. Please try again.';

      if (error.name === 'AbortError') {
        errorMessage = 'Request timed out. The image may be too complex or the server is busy. Please try again.';
      } else if (error.message) {
        errorMessage = error.message;
      } else if (!navigator.onLine) {
        errorMessage = 'No internet connection. Please check your network and try again.';
      }

      setUploadError(errorMessage);
      onValidationError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardBody>
        <Content>
          <h2>Upload Design Screenshot</h2>
          <p style={{ marginBottom: '1rem' }}>
            Upload a screenshot of your design to validate it against PatternFly design system standards.
          </p>
          <div style={{ fontSize: '0.875rem', color: '#6a6e73', marginBottom: '1rem' }}>
            <strong>Supported formats:</strong> PNG, JPEG, GIF, WebP<br />
            <strong>Maximum size:</strong> 10MB<br />
            <strong>Best results:</strong> Clear, high-resolution screenshots with visible text and components
          </div>
        </Content>

        {uploadError && (
          <Alert
            variant="danger"
            title="Upload Error"
            actionClose={<AlertActionCloseButton onClose={() => setUploadError(null)} />}
            style={{ marginBottom: '1rem' }}
          >
            {uploadError}
          </Alert>
        )}

        <FileUpload
          id="screenshot-upload"
          value={filename}
          filename={filename}
          filenamePlaceholder="Drag and drop an image or upload one"
          onFileInputChange={handleFileInputChange}
          onClearClick={handleClear}
          browseButtonText="Browse"
          clearButtonText="Clear"
          type="text"
          hideDefaultPreview
          isDisabled={isLoading}
          accept="image/*"
        />

        <div style={{ marginTop: '1rem' }}>
          <Button
            variant="primary"
            onClick={handleUpload}
            isDisabled={!filename || isLoading}
            icon={isLoading ? <Spinner size="md" /> : <UploadIcon />}
          >
            {isLoading ? 'Analyzing...' : 'Validate Design'}
          </Button>
        </div>

        {isLoading && (
          <div style={{ marginTop: '1rem' }}>
            <Content>
              <p>
                <Spinner size="sm" /> Analyzing your design with AI...
              </p>
              <p style={{ fontSize: '0.875rem', color: '#6a6e73' }}>
                This may take 10-30 seconds depending on the complexity of your design.
              </p>
            </Content>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
