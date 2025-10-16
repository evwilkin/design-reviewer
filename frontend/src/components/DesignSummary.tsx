import { useState } from 'react';
import {
  Card,
  CardBody,
  CardTitle,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Label,
  ExpandableSection,
  DataList,
  DataListItem,
  DataListItemRow,
  DataListItemCells,
  DataListCell
} from '@patternfly/react-core';
import type { AnalysisSummary } from '../services/pluginApi';

interface DesignSummaryProps {
  summary: AnalysisSummary;
}

// PatternFly component list for filtering
const PATTERNFLY_COMPONENTS = [
  'AboutModal', 'Accordion', 'ActionList', 'Alert', 'ApplicationLauncher', 'Avatar',
  'BackToTop', 'Backdrop', 'BackgroundImage', 'Badge', 'Banner', 'Brand', 'Breadcrumb',
  'Button', 'CalendarMonth', 'Card', 'Checkbox', 'Chip', 'ClipboardCopy',
  'CodeBlock', 'CodeEditor', 'Content', 'DataList', 'DatePicker', 'DateTimePicker',
  'DescriptionList', 'Divider', 'DragAndDrop', 'Drawer', 'Dropdown', 'DualListSelector',
  'EmptyState', 'ExpandableSection', 'FileUpload', 'Form', 'FormControl', 'FormSelect',
  'HelperText', 'Hint', 'Icon', 'InlineEdit', 'InputGroup', 'Input', 'JumpLinks',
  'Label', 'List', 'LoginPage', 'Masthead', 'Menu', 'MenuToggle', 'Modal',
  'Navigation', 'Nav', 'NotificationBadge', 'NotificationDrawer', 'NumberInput',
  'OverflowMenu', 'Page', 'Pagination', 'Panel', 'Popover', 'Progress', 'ProgressStepper',
  'Radio', 'SearchInput', 'Select', 'Sidebar', 'SimpleList', 'Skeleton', 'SkipToContent',
  'Slider', 'Spinner', 'Switch', 'Table', 'Tabs', 'Tab', 'TextArea', 'TextInput',
  'TextInputGroup', 'Tile', 'TimePicker', 'Timestamp', 'Title',
  'ToggleGroup', 'Toolbar', 'Tooltip', 'TreeView', 'Truncate', 'Wizard'
];

export const DesignSummary: React.FC<DesignSummaryProps> = ({ summary }) => {
  const [isStatsExpanded, setIsStatsExpanded] = useState(true);
  const [isColorsExpanded, setIsColorsExpanded] = useState(false);
  const [isFontsExpanded, setIsFontsExpanded] = useState(false);
  const [isComponentsExpanded, setIsComponentsExpanded] = useState(false);

  // Filter components to only show PatternFly matches
  const patternflyComponents = summary.components.filter(comp =>
    PATTERNFLY_COMPONENTS.some(pfComp =>
      comp.toLowerCase().includes(pfComp.toLowerCase()) ||
      pfComp.toLowerCase().includes(comp.toLowerCase())
    )
  );

  return (
    <Card isCompact>
      <CardTitle>Design Summary</CardTitle>
      <CardBody>
        {/* Overview - Expanded by default */}
        <ExpandableSection
          toggleText="Overview"
          onToggle={(_event, isOpen) => setIsStatsExpanded(isOpen)}
          isExpanded={isStatsExpanded}
          isIndented
        >
          <DescriptionList isCompact isHorizontal>
            <DescriptionListGroup>
              <DescriptionListTerm>Nodes</DescriptionListTerm>
              <DescriptionListDescription>{summary.nodeCount}</DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>Colors</DescriptionListTerm>
              <DescriptionListDescription>{summary.colors.length}</DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>Fonts</DescriptionListTerm>
              <DescriptionListDescription>{summary.fonts.length}</DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>PF Components</DescriptionListTerm>
              <DescriptionListDescription>{patternflyComponents.length}</DescriptionListDescription>
            </DescriptionListGroup>
            <DescriptionListGroup>
              <DescriptionListTerm>Variables</DescriptionListTerm>
              <DescriptionListDescription>{summary.variables.length}</DescriptionListDescription>
            </DescriptionListGroup>
          </DescriptionList>
        </ExpandableSection>

        {/* Colors */}
        <ExpandableSection
          toggleText={`Colors (${summary.colors.length})`}
          onToggle={(_event, isOpen) => setIsColorsExpanded(isOpen)}
          isExpanded={isColorsExpanded}
          isIndented
        >
          {summary.colors.length > 0 ? (
            <>
              <DataList isCompact aria-label="Colors list">
                {summary.colors.slice(0, 20).map((color, idx) => (
                  <DataListItem key={idx}>
                    <DataListItemRow>
                      <DataListItemCells
                        dataListCells={[
                          <DataListCell key="swatch">
                            <div
                              style={{
                                width: '20px',
                                height: '20px',
                                backgroundColor: color,
                                border: '1px solid #ccc',
                                borderRadius: '3px'
                              }}
                            />
                          </DataListCell>,
                          <DataListCell key="code">
                            <code style={{ fontSize: '0.875rem' }}>{color}</code>
                          </DataListCell>
                        ]}
                      />
                    </DataListItemRow>
                  </DataListItem>
                ))}
              </DataList>
              {summary.colors.length > 20 && (
                <p style={{ fontSize: '0.75rem', marginTop: '8px', color: '#6a6e73' }}>
                  Showing first 20 of {summary.colors.length} colors
                </p>
              )}
            </>
          ) : (
            <p style={{ fontSize: '0.875rem', margin: '8px 0' }}>No colors found</p>
          )}
        </ExpandableSection>

        {/* Fonts */}
        <ExpandableSection
          toggleText={`Fonts (${summary.fonts.length})`}
          onToggle={(_event, isOpen) => setIsFontsExpanded(isOpen)}
          isExpanded={isFontsExpanded}
          isIndented
        >
          {summary.fonts.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {summary.fonts.map((font, idx) => (
                <Label key={idx} color="blue" isCompact>
                  {font}
                </Label>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.875rem', margin: '8px 0' }}>No fonts found</p>
          )}
        </ExpandableSection>

        {/* PatternFly Components Only */}
        <ExpandableSection
          toggleText={`PatternFly Components (${patternflyComponents.length})`}
          onToggle={(_event, isOpen) => setIsComponentsExpanded(isOpen)}
          isExpanded={isComponentsExpanded}
          isIndented
        >
          {patternflyComponents.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {patternflyComponents.map((component, idx) => (
                <Label key={idx} color="purple" isCompact>
                  {component}
                </Label>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.875rem', margin: '8px 0' }}>
              No PatternFly components detected
            </p>
          )}
        </ExpandableSection>
      </CardBody>
    </Card>
  );
};
