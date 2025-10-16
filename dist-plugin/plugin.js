"use strict";
/**
 * PatternFly Design Reviewer - Figma Plugin
 *
 * This plugin extracts design elements (colors, typography, spacing, components)
 * from Figma designs and validates them against PatternFly design system guidelines.
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
// Show the plugin UI
figma.showUI(__html__, {
    width: 800,
    height: 600,
    themeColors: true
});
/**
 * Extract color information from a node
 */
function extractColors(node) {
    const colors = [];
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
function rgbaToHex(r, g, b, a) {
    const toHex = (n) => {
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
function extractTypography(node) {
    return {
        fontFamily: node.fontName !== figma.mixed ? node.fontName.family : 'mixed',
        fontWeight: node.fontName !== figma.mixed ? node.fontName.style : 'mixed',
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
function extractSpacing(node) {
    if (node.layoutMode === 'NONE')
        return null;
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
function extractComponentInfo(node) {
    return __awaiter(this, void 0, void 0, function* () {
        const mainComponent = yield node.getMainComponentAsync();
        return {
            name: node.name,
            componentName: (mainComponent === null || mainComponent === void 0 ? void 0 : mainComponent.name) || 'Unknown',
            componentKey: (mainComponent === null || mainComponent === void 0 ? void 0 : mainComponent.key) || null,
            variant: node.variantProperties || null
        };
    });
}
/**
 * Extract variable usage from nodes
 */
function extractVariables(node) {
    const variables = [];
    // Check bound variables
    if ('boundVariables' in node && node.boundVariables) {
        const boundVars = node.boundVariables;
        for (const [field, binding] of Object.entries(boundVars)) {
            if (binding && typeof binding === 'object' && 'id' in binding) {
                variables.push({
                    field,
                    id: binding.id,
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
function analyzeNode(node_1) {
    return __awaiter(this, arguments, void 0, function* (node, depth = 0) {
        const analysis = {
            id: node.id,
            name: node.name,
            type: node.type,
            depth
        };
        // Extract colors (only for SceneNodes)
        if (node.type !== 'PAGE') {
            const colors = extractColors(node);
            if (colors.length > 0) {
                analysis.colors = colors;
            }
        }
        // Extract typography for text nodes
        if (node.type === 'TEXT') {
            analysis.typography = extractTypography(node);
        }
        // Extract spacing for frames with auto-layout
        if (node.type === 'FRAME' || node.type === 'COMPONENT' || node.type === 'INSTANCE') {
            const spacing = extractSpacing(node);
            if (spacing) {
                analysis.spacing = spacing;
            }
        }
        // Extract component information for instances
        if (node.type === 'INSTANCE') {
            analysis.component = yield extractComponentInfo(node);
        }
        // Extract variables (only for SceneNodes)
        if (node.type !== 'PAGE') {
            const variables = extractVariables(node);
            if (variables.length > 0) {
                analysis.variables = variables;
            }
        }
        // Recursively analyze children
        if ('children' in node && node.children) {
            analysis.children = [];
            for (const child of node.children) {
                const childAnalysis = yield analyzeNode(child, depth + 1);
                analysis.children.push(childAnalysis);
            }
        }
        return analysis;
    });
}
/**
 * Analyze the current selection or page
 */
function analyzeDesign() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const selection = figma.currentPage.selection;
            if (selection.length === 0) {
                // Analyze the entire current page if nothing is selected
                figma.ui.postMessage({
                    type: 'analysis-start',
                    data: { scope: 'page', name: figma.currentPage.name }
                });
                const pageAnalysis = yield analyzeNode(figma.currentPage);
                // Extract summary statistics
                const summary = extractSummary(pageAnalysis);
                figma.ui.postMessage({
                    type: 'analysis-complete',
                    data: {
                        analysis: pageAnalysis,
                        summary
                    }
                });
            }
            else {
                // Analyze selected nodes
                figma.ui.postMessage({
                    type: 'analysis-start',
                    data: { scope: 'selection', count: selection.length }
                });
                const analyses = [];
                for (const node of selection) {
                    const analysis = yield analyzeNode(node);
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
        }
        catch (error) {
            figma.ui.postMessage({
                type: 'error',
                data: { message: error instanceof Error ? error.message : String(error) }
            });
        }
    });
}
/**
 * Extract summary statistics from analysis
 */
function extractSummary(analysis) {
    const summary = {
        colors: new Set(),
        fonts: new Set(),
        components: new Set(),
        variables: [],
        nodeCount: 0
    };
    function traverse(node) {
        var _a, _b;
        summary.nodeCount++;
        if (node.colors) {
            node.colors.forEach((color) => summary.colors.add(color));
        }
        if ((_a = node.typography) === null || _a === void 0 ? void 0 : _a.fontFamily) {
            summary.fonts.add(node.typography.fontFamily);
        }
        if ((_b = node.component) === null || _b === void 0 ? void 0 : _b.componentName) {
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
function extractSummaryFromMultiple(analyses) {
    const combined = {
        colors: new Set(),
        fonts: new Set(),
        components: new Set(),
        variables: [],
        nodeCount: 0
    };
    analyses.forEach(analysis => {
        const summary = extractSummary(analysis);
        summary.colors.forEach((c) => combined.colors.add(c));
        summary.fonts.forEach((f) => combined.fonts.add(f));
        summary.components.forEach((c) => combined.components.add(c));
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
function getVariableDetails(variableIds) {
    return __awaiter(this, void 0, void 0, function* () {
        const details = [];
        for (const id of variableIds) {
            try {
                const variable = yield figma.variables.getVariableByIdAsync(id);
                if (variable) {
                    const collection = yield figma.variables.getVariableCollectionByIdAsync(variable.variableCollectionId);
                    details.push({
                        id: variable.id,
                        name: variable.name,
                        resolvedType: variable.resolvedType,
                        collection: {
                            id: collection === null || collection === void 0 ? void 0 : collection.id,
                            name: collection === null || collection === void 0 ? void 0 : collection.name
                        }
                    });
                }
            }
            catch (error) {
                console.error(`Error getting variable ${id}:`, error);
            }
        }
        return details;
    });
}
// Listen for messages from the UI
figma.ui.onmessage = (msg) => __awaiter(void 0, void 0, void 0, function* () {
    if (msg.type === 'analyze-design') {
        yield analyzeDesign();
    }
    else if (msg.type === 'get-variable-details') {
        const details = yield getVariableDetails(msg.variableIds);
        figma.ui.postMessage({
            type: 'variable-details',
            data: details
        });
    }
    else if (msg.type === 'export-screenshot') {
        try {
            const selection = figma.currentPage.selection;
            if (selection.length === 0) {
                // Export current page
                const bytes = yield figma.currentPage.exportAsync({
                    format: 'PNG',
                    constraint: { type: 'SCALE', value: 2 }
                });
                figma.ui.postMessage({
                    type: 'screenshot-exported',
                    data: { bytes: Array.from(bytes) }
                });
            }
            else {
                // Export first selected node
                const bytes = yield selection[0].exportAsync({
                    format: 'PNG',
                    constraint: { type: 'SCALE', value: 2 }
                });
                figma.ui.postMessage({
                    type: 'screenshot-exported',
                    data: { bytes: Array.from(bytes) }
                });
            }
        }
        catch (error) {
            figma.ui.postMessage({
                type: 'error',
                data: { message: error instanceof Error ? error.message : String(error) }
            });
        }
    }
    else if (msg.type === 'resize') {
        figma.ui.resize(msg.width, msg.height);
    }
    else if (msg.type === 'cancel') {
        figma.closePlugin();
    }
});
// Initial setup
console.log('PatternFly Design Reviewer plugin loaded');
