import {
  Card,
  CardBody,
  CardTitle,
  Alert,
  List,
  ListItem,
  Label,
  Content,
  Grid,
  GridItem,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Button
} from '@patternfly/react-core';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InfoCircleIcon,
  ExternalLinkAltIcon
} from '@patternfly/react-icons';

interface ValidationIssue {
  category: 'components' | 'layout' | 'colors' | 'typography' | 'accessibility';
  severity: 'error' | 'warning' | 'info';
  message: string;
  docLink: string;
  location?: string;
}

interface PositiveFeedback {
  category: string;
  message: string;
  docLink: string;
}

interface ValidationResult {
  summary: {
    overallScore: number;
    totalIssues: number;
    issuesByCategory: Record<string, number>;
    issuesBySeverity: Record<string, number>;
  };
  positives: PositiveFeedback[];
  issues: ValidationIssue[];
}

interface ValidationResultsProps {
  result: ValidationResult;
  onReset: () => void;
  mockMode?: boolean;
}

export const ValidationResults: React.FC<ValidationResultsProps> = ({ result, onReset, mockMode = false }) => {
  const getScoreColor = (score: number): 'success' | 'warning' | 'danger' => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error':
        return <ExclamationCircleIcon color="var(--pf-v5-global--danger-color--100)" />;
      case 'warning':
        return <ExclamationTriangleIcon color="var(--pf-v5-global--warning-color--100)" />;
      case 'info':
        return <InfoCircleIcon color="var(--pf-v5-global--info-color--100)" />;
      default:
        return null;
    }
  };

  const getSeverityVariant = (severity: string): 'blue' | 'gold' | 'red' => {
    switch (severity) {
      case 'error':
        return 'red';
      case 'warning':
        return 'gold';
      case 'info':
        return 'blue';
      default:
        return 'blue';
    }
  };

  const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
      components: 'Components',
      layout: 'Layout & Spacing',
      colors: 'Colors',
      typography: 'Typography',
      accessibility: 'Accessibility'
    };
    return labels[category] || category;
  };

  // Group issues by severity
  const errorIssues = result.issues.filter(i => i.severity === 'error');
  const warningIssues = result.issues.filter(i => i.severity === 'warning');
  const infoIssues = result.issues.filter(i => i.severity === 'info');

  return (
    <div>
      {/* Mock Mode Alert */}
      {mockMode && (
        <Alert
          variant="info"
          title="Test Mode Active"
          isInline
          style={{ marginBottom: '1.5rem' }}
        >
          <p>
            You're viewing mock validation data. To get real AI-powered analysis, add your Google Gemini API key to <code>backend/.env</code>
          </p>
        </Alert>
      )}

      {/* Summary Card */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <CardTitle>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Validation Results</span>
            <Button variant="secondary" onClick={onReset}>
              Validate Another Design
            </Button>
          </div>
        </CardTitle>
        <CardBody>
          <Grid hasGutter>
            <GridItem span={12} md={6} lg={3}>
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <div
                  style={{
                    fontSize: '3rem',
                    fontWeight: 'bold',
                    color: `var(--pf-v5-global--${getScoreColor(result.summary.overallScore)}-color--100)`
                  }}
                >
                  {result.summary.overallScore}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6a6e73' }}>Overall Score</div>
              </div>
            </GridItem>
            <GridItem span={12} md={6} lg={3}>
              <div style={{ padding: '1rem' }}>
                <DescriptionList isCompact>
                  <DescriptionListGroup>
                    <DescriptionListTerm>Total Issues</DescriptionListTerm>
                    <DescriptionListDescription>{result.summary.totalIssues}</DescriptionListDescription>
                  </DescriptionListGroup>
                  <DescriptionListGroup>
                    <DescriptionListTerm>Errors</DescriptionListTerm>
                    <DescriptionListDescription>
                      <Label color="red">{result.summary.issuesBySeverity.error || 0}</Label>
                    </DescriptionListDescription>
                  </DescriptionListGroup>
                </DescriptionList>
              </div>
            </GridItem>
            <GridItem span={12} md={6} lg={3}>
              <div style={{ padding: '1rem' }}>
                <DescriptionList isCompact>
                  <DescriptionListGroup>
                    <DescriptionListTerm>Warnings</DescriptionListTerm>
                    <DescriptionListDescription>
                      <Label color="gold">{result.summary.issuesBySeverity.warning || 0}</Label>
                    </DescriptionListDescription>
                  </DescriptionListGroup>
                  <DescriptionListGroup>
                    <DescriptionListTerm>Info</DescriptionListTerm>
                    <DescriptionListDescription>
                      <Label color="blue">{result.summary.issuesBySeverity.info || 0}</Label>
                    </DescriptionListDescription>
                  </DescriptionListGroup>
                </DescriptionList>
              </div>
            </GridItem>
            <GridItem span={12} md={6} lg={3}>
              <div style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  Issues by Category
                </div>
                {Object.entries(result.summary.issuesByCategory).map(([category, count]) => (
                  <div key={category} style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    {getCategoryLabel(category)}: {count}
                  </div>
                ))}
              </div>
            </GridItem>
          </Grid>
        </CardBody>
      </Card>

      {/* Positive Feedback */}
      {result.positives.length > 0 && (
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardTitle>
            <CheckCircleIcon color="var(--pf-v5-global--success-color--100)" /> What's Done Well
          </CardTitle>
          <CardBody>
            <List isPlain>
              {result.positives.map((positive, index) => (
                <ListItem key={index}>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                      <Label color="green">{getCategoryLabel(positive.category)}</Label>
                    </div>
                    <div>{positive.message}</div>
                    <div style={{ marginTop: '0.25rem' }}>
                      <a href={positive.docLink} target="_blank" rel="noopener noreferrer">
                        Learn more <ExternalLinkAltIcon />
                      </a>
                    </div>
                  </div>
                </ListItem>
              ))}
            </List>
          </CardBody>
        </Card>
      )}

      {/* Error Issues */}
      {errorIssues.length > 0 && (
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardTitle>
            <ExclamationCircleIcon color="var(--pf-v5-global--danger-color--100)" /> Errors ({errorIssues.length})
          </CardTitle>
          <CardBody>
            <Content>
              <p style={{ marginBottom: '1rem' }}>
                Critical issues that should be fixed. These may affect accessibility or core functionality.
              </p>
            </Content>
            <List isPlain>
              {errorIssues.map((issue, index) => (
                <ListItem key={index}>
                  <Alert
                    variant="danger"
                    title={
                      <span>
                        <Label color={getSeverityVariant(issue.severity)}>
                          {getCategoryLabel(issue.category)}
                        </Label>
                        {issue.location && ` - ${issue.location}`}
                      </span>
                    }
                    isInline
                    style={{ marginBottom: '0.5rem' }}
                  >
                    <div>{issue.message}</div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <a href={issue.docLink} target="_blank" rel="noopener noreferrer">
                        View PatternFly documentation <ExternalLinkAltIcon />
                      </a>
                    </div>
                  </Alert>
                </ListItem>
              ))}
            </List>
          </CardBody>
        </Card>
      )}

      {/* Warning Issues */}
      {warningIssues.length > 0 && (
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardTitle>
            <ExclamationTriangleIcon color="var(--pf-v5-global--warning-color--100)" /> Warnings ({warningIssues.length})
          </CardTitle>
          <CardBody>
            <Content>
              <p style={{ marginBottom: '1rem' }}>
                Best practice violations. Consider fixing these to better align with PatternFly standards.
              </p>
            </Content>
            <List isPlain>
              {warningIssues.map((issue, index) => (
                <ListItem key={index}>
                  <Alert
                    variant="warning"
                    title={
                      <span>
                        <Label color={getSeverityVariant(issue.severity)}>
                          {getCategoryLabel(issue.category)}
                        </Label>
                        {issue.location && ` - ${issue.location}`}
                      </span>
                    }
                    isInline
                    style={{ marginBottom: '0.5rem' }}
                  >
                    <div>{issue.message}</div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <a href={issue.docLink} target="_blank" rel="noopener noreferrer">
                        View PatternFly documentation <ExternalLinkAltIcon />
                      </a>
                    </div>
                  </Alert>
                </ListItem>
              ))}
            </List>
          </CardBody>
        </Card>
      )}

      {/* Info Issues */}
      {infoIssues.length > 0 && (
        <Card>
          <CardTitle>
            <InfoCircleIcon color="var(--pf-v5-global--info-color--100)" /> Suggestions ({infoIssues.length})
          </CardTitle>
          <CardBody>
            <Content>
              <p style={{ marginBottom: '1rem' }}>
                Informational observations and suggestions to consider.
              </p>
            </Content>
            <List isPlain>
              {infoIssues.map((issue, index) => (
                <ListItem key={index}>
                  <Alert
                    variant="info"
                    title={
                      <span>
                        <Label color={getSeverityVariant(issue.severity)}>
                          {getCategoryLabel(issue.category)}
                        </Label>
                        {issue.location && ` - ${issue.location}`}
                      </span>
                    }
                    isInline
                    style={{ marginBottom: '0.5rem' }}
                  >
                    <div>{issue.message}</div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <a href={issue.docLink} target="_blank" rel="noopener noreferrer">
                        View PatternFly documentation <ExternalLinkAltIcon />
                      </a>
                    </div>
                  </Alert>
                </ListItem>
              ))}
            </List>
          </CardBody>
        </Card>
      )}

      {/* No Issues */}
      {result.issues.length === 0 && (
        <Alert variant="success" title="Perfect Score!" isInline>
          <p>
            Congratulations! No issues were found in your design. It appears to fully comply with
            PatternFly design system standards.
          </p>
        </Alert>
      )}
    </div>
  );
};
