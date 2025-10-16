/**
 * PatternFly Design Reviewer - Figma Plugin
 *
 * This plugin extracts design elements (colors, typography, spacing, components)
 * from Figma designs and validates them against PatternFly design system guidelines.
 */

// Show the plugin UI
figma.showUI(__html__, {
  width: 800,
  height: 600,
  themeColors: true
});

/**
 * Extract color information from a node
 */
function extractColors(node: SceneNode): string[] {
  const colors: string[] = [];

  if ('fills' in node && Array.isArray(node.fills)) {
    node.fills.forEach((fill) => {
      if (fill.type === 'SOLID' && fill.visible !== false) {
        const { r, g, b, a = 1 } = fill.color;
        const alpha = fill.opacity !== undefined ? fill.opacity * a : a;
        colors.push(rgbaToHex(r, g, b, alpha));
      }
    });
  }

  if ('strokes' in node && Array.isArray(node.strokes)) {
    node.strokes.forEach((stroke) => {
      if (stroke.type === 'SOLID' && stroke.visible !== false) {
        const { r, g, b, a = 1 } = stroke.color;
        const alpha = stroke.opacity !== undefined ? stroke.opacity * a : a;
        colors.push(rgbaToHex(r, g, b, alpha));
      }
    });
  }

  return colors;
}

/**
 * Convert RGBA to hex color
 */
function rgbaToHex(r: number, g: number, b: number, a: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(n * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  if (a < 1) {
    return `${hex}${toHex(a)}`;
  }
  return hex;
}

/**
 * Extract typography information from text nodes
 */
function extractTypography(node: TextNode): any {
  return {
    fontFamily: node.fontName !== figma.mixed ? (node.fontName as FontName).family : 'mixed',
    fontWeight: node.fontName !== figma.mixed ? (node.fontName as FontName).style : 'mixed',
    fontSize: node.fontSize !== figma.mixed ? node.fontSize : 'mixed',
    lineHeight: node.lineHeight !== figma.mixed ? node.lineHeight : 'mixed',
    letterSpacing: node.letterSpacing !== figma.mixed ? node.letterSpacing : 'mixed',
    textAlignHorizontal: node.textAlignHorizontal,
    textCase: node.textCase !== figma.mixed ? node.textCase : 'mixed'
  };
}

/**
 * Extract spacing information from auto-layout
 */
function extractSpacing(node: FrameNode | ComponentNode | InstanceNode): any {
  if (node.layoutMode === 'NONE') return null;

  return {
    mode: node.layoutMode,
    paddingLeft: node.paddingLeft,
    paddingRight: node.paddingRight,
    paddingTop: node.paddingTop,
    paddingBottom: node.paddingBottom,
    itemSpacing: node.itemSpacing,
    counterAxisSpacing: node.counterAxisSpacing || 0
  };
}

/**
 * Extract component information
 */
async function extractComponentInfo(node: InstanceNode): Promise<any> {
  const mainComponent = await node.getMainComponentAsync();
  return {
    name: node.name,
    componentName: mainComponent?.name || 'Unknown',
    componentKey: mainComponent?.key || null,
    variant: node.variantProperties || null
  };
}

/**
 * Extract variable usage from nodes
 */
function extractVariables(node: SceneNode): any[] {
  const variables: any[] = [];

  // Check bound variables
  if ('boundVariables' in node && node.boundVariables) {
    const boundVars = node.boundVariables as any;

    for (const [field, binding] of Object.entries(boundVars)) {
      if (binding && typeof binding === 'object' && 'id' in binding) {
        variables.push({
          field,
          id: (binding as any).id,
          type: 'bound'
        });
      }
    }
  }

  return variables;
}

/**
 * Recursively analyze a node and its children
 */
async function analyzeNode(node: SceneNode | PageNode, depth: number = 0): Promise<any> {
  const analysis: any = {
    id: node.id,
    name: node.name,
    type: node.type,
    depth
  };

  // Extract colors (only for SceneNodes)
  if (node.type !== 'PAGE') {
    const colors = extractColors(node as SceneNode);
    if (colors.length > 0) {
      analysis.colors = colors;
    }
  }

  // Extract typography for text nodes
  if (node.type === 'TEXT') {
    analysis.typography = extractTypography(node as TextNode);
  }

  // Extract spacing for frames with auto-layout
  if (node.type === 'FRAME' || node.type === 'COMPONENT' || node.type === 'INSTANCE') {
    const spacing = extractSpacing(node as FrameNode);
    if (spacing) {
      analysis.spacing = spacing;
    }
  }

  // Extract component information for instances
  if (node.type === 'INSTANCE') {
    analysis.component = await extractComponentInfo(node as InstanceNode);
  }

  // Extract variables (only for SceneNodes)
  if (node.type !== 'PAGE') {
    const variables = extractVariables(node as SceneNode);
    if (variables.length > 0) {
      analysis.variables = variables;
    }
  }

  // Recursively analyze children
  if ('children' in node && node.children) {
    analysis.children = [];
    for (const child of node.children) {
      const childAnalysis = await analyzeNode(child, depth + 1);
      analysis.children.push(childAnalysis);
    }
  }

  return analysis;
}

/**
 * Analyze the current selection or page
 */
async function analyzeDesign() {
  try {
    const selection = figma.currentPage.selection;

    if (selection.length === 0) {
      // Analyze the entire current page if nothing is selected
      figma.ui.postMessage({
        type: 'analysis-start',
        data: { scope: 'page', name: figma.currentPage.name }
      });

      const pageAnalysis = await analyzeNode(figma.currentPage);

      // Extract summary statistics
      const summary = extractSummary(pageAnalysis);

      figma.ui.postMessage({
        type: 'analysis-complete',
        data: {
          analysis: pageAnalysis,
          summary
        }
      });
    } else {
      // Analyze selected nodes
      figma.ui.postMessage({
        type: 'analysis-start',
        data: { scope: 'selection', count: selection.length }
      });

      const analyses = [];
      for (const node of selection) {
        const analysis = await analyzeNode(node);
        analyses.push(analysis);
      }

      const summary = extractSummaryFromMultiple(analyses);

      figma.ui.postMessage({
        type: 'analysis-complete',
        data: {
          analyses,
          summary
        }
      });
    }
  } catch (error) {
    figma.ui.postMessage({
      type: 'error',
      data: { message: error instanceof Error ? error.message : String(error) }
    });
  }
}

/**
 * Extract summary statistics from analysis
 */
function extractSummary(analysis: any): any {
  const summary = {
    colors: new Set<string>(),
    fonts: new Set<string>(),
    components: new Set<string>(),
    variables: [] as any[],
    nodeCount: 0
  };

  function traverse(node: any) {
    summary.nodeCount++;

    if (node.colors) {
      node.colors.forEach((color: string) => summary.colors.add(color));
    }

    if (node.typography?.fontFamily) {
      summary.fonts.add(node.typography.fontFamily);
    }

    if (node.component?.componentName) {
      summary.components.add(node.component.componentName);
    }

    if (node.variables) {
      summary.variables.push(...node.variables);
    }

    if (node.children) {
      node.children.forEach(traverse);
    }
  }

  traverse(analysis);

  return {
    colors: Array.from(summary.colors),
    fonts: Array.from(summary.fonts),
    components: Array.from(summary.components),
    variables: summary.variables,
    nodeCount: summary.nodeCount
  };
}

/**
 * Extract summary from multiple analyses
 */
function extractSummaryFromMultiple(analyses: any[]): any {
  const combined = {
    colors: new Set<string>(),
    fonts: new Set<string>(),
    components: new Set<string>(),
    variables: [] as any[],
    nodeCount: 0
  };

  analyses.forEach(analysis => {
    const summary = extractSummary(analysis);
    summary.colors.forEach((c: string) => combined.colors.add(c));
    summary.fonts.forEach((f: string) => combined.fonts.add(f));
    summary.components.forEach((c: string) => combined.components.add(c));
    combined.variables.push(...summary.variables);
    combined.nodeCount += summary.nodeCount;
  });

  return {
    colors: Array.from(combined.colors),
    fonts: Array.from(combined.fonts),
    components: Array.from(combined.components),
    variables: combined.variables,
    nodeCount: combined.nodeCount
  };
}

/**
 * Get collection and mode information for variables
 */
async function getVariableDetails(variableIds: string[]) {
  const details = [];

  for (const id of variableIds) {
    try {
      const variable = await figma.variables.getVariableByIdAsync(id);
      if (variable) {
        const collection = await figma.variables.getVariableCollectionByIdAsync(
          variable.variableCollectionId
        );

        details.push({
          id: variable.id,
          name: variable.name,
          resolvedType: variable.resolvedType,
          collection: {
            id: collection?.id,
            name: collection?.name
          }
        });
      }
    } catch (error) {
      console.error(`Error getting variable ${id}:`, error);
    }
  }

  return details;
}

// Listen for messages from the UI
figma.ui.onmessage = async (msg) => {
  if (msg.type === 'analyze-design') {
    await analyzeDesign();
  } else if (msg.type === 'get-variable-details') {
    const details = await getVariableDetails(msg.variableIds);
    figma.ui.postMessage({
      type: 'variable-details',
      data: details
    });
  } else if (msg.type === 'export-screenshot') {
    try {
      const selection = figma.currentPage.selection;
      if (selection.length === 0) {
        // Export current page
        const bytes = await figma.currentPage.exportAsync({
          format: 'PNG',
          constraint: { type: 'SCALE', value: 2 }
        });
        figma.ui.postMessage({
          type: 'screenshot-exported',
          data: { bytes: Array.from(bytes) }
        });
      } else {
        // Export first selected node
        const bytes = await selection[0].exportAsync({
          format: 'PNG',
          constraint: { type: 'SCALE', value: 2 }
        });
        figma.ui.postMessage({
          type: 'screenshot-exported',
          data: { bytes: Array.from(bytes) }
        });
      }
    } catch (error) {
      figma.ui.postMessage({
        type: 'error',
        data: { message: error instanceof Error ? error.message : String(error) }
      });
    }
  } else if (msg.type === 'resize') {
    figma.ui.resize(msg.width, msg.height);
  } else if (msg.type === 'cancel') {
    figma.closePlugin();
  }
};

// Initial setup
console.log('PatternFly Design Reviewer plugin loaded');
