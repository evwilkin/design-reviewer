/**
 * Plugin API Service
 *
 * Handles communication between the UI and the Figma plugin code
 */

export interface DesignAnalysis {
  id: string;
  name: string;
  type: string;
  depth: number;
  colors?: string[];
  typography?: any;
  spacing?: any;
  component?: any;
  variables?: any[];
  children?: DesignAnalysis[];
}

export interface AnalysisSummary {
  colors: string[];
  fonts: string[];
  components: string[];
  variables: any[];
  nodeCount: number;
}

export interface AnalysisResult {
  analysis?: DesignAnalysis;
  analyses?: DesignAnalysis[];
  summary: AnalysisSummary;
}

// Check if running in Figma plugin environment
export const isPluginEnvironment = (): boolean => {
  return typeof window !== 'undefined' && window.parent !== window;
};

/**
 * Send a message to the plugin code
 */
export const sendToPlugin = (type: string, data?: any) => {
  if (isPluginEnvironment()) {
    parent.postMessage({ pluginMessage: { type, ...data } }, '*');
  }
};

/**
 * Request design analysis from the plugin
 */
export const analyzeDesign = (): Promise<AnalysisResult> => {
  return new Promise((resolve, reject) => {
    if (!isPluginEnvironment()) {
      reject(new Error('Not in plugin environment'));
      return;
    }

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Analysis timeout'));
    }, 30000);

    const handleMessage = (event: MessageEvent) => {
      if (event.data.pluginMessage?.type === 'analysis-complete') {
        cleanup();
        resolve(event.data.pluginMessage.data);
      } else if (event.data.pluginMessage?.type === 'error') {
        cleanup();
        reject(new Error(event.data.pluginMessage.data.message));
      }
    };

    const cleanup = () => {
      clearTimeout(timeout);
      window.removeEventListener('message', handleMessage);
    };

    window.addEventListener('message', handleMessage);
    sendToPlugin('analyze-design');
  });
};

/**
 * Get detailed variable information
 */
export const getVariableDetails = (variableIds: string[]): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    if (!isPluginEnvironment()) {
      reject(new Error('Not in plugin environment'));
      return;
    }

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Variable details timeout'));
    }, 10000);

    const handleMessage = (event: MessageEvent) => {
      if (event.data.pluginMessage?.type === 'variable-details') {
        cleanup();
        resolve(event.data.pluginMessage.data);
      }
    };

    const cleanup = () => {
      clearTimeout(timeout);
      window.removeEventListener('message', handleMessage);
    };

    window.addEventListener('message', handleMessage);
    sendToPlugin('get-variable-details', { variableIds });
  });
};

/**
 * Export screenshot of current selection or page
 */
export const exportScreenshot = (): Promise<Uint8Array> => {
  return new Promise((resolve, reject) => {
    if (!isPluginEnvironment()) {
      reject(new Error('Not in plugin environment'));
      return;
    }

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Screenshot export timeout'));
    }, 30000);

    const handleMessage = (event: MessageEvent) => {
      if (event.data.pluginMessage?.type === 'screenshot-exported') {
        cleanup();
        const bytes = new Uint8Array(event.data.pluginMessage.data.bytes);
        resolve(bytes);
      } else if (event.data.pluginMessage?.type === 'error') {
        cleanup();
        reject(new Error(event.data.pluginMessage.data.message));
      }
    };

    const cleanup = () => {
      clearTimeout(timeout);
      window.removeEventListener('message', handleMessage);
    };

    window.addEventListener('message', handleMessage);
    sendToPlugin('export-screenshot');
  });
};

/**
 * Resize the plugin window
 */
export const resizePlugin = (width: number, height: number) => {
  sendToPlugin('resize', { width, height });
};

/**
 * Close the plugin
 */
export const closePlugin = () => {
  sendToPlugin('cancel');
};

/**
 * Listen for analysis start events
 */
export const onAnalysisStart = (callback: (data: any) => void) => {
  const handleMessage = (event: MessageEvent) => {
    if (event.data.pluginMessage?.type === 'analysis-start') {
      callback(event.data.pluginMessage.data);
    }
  };

  window.addEventListener('message', handleMessage);

  return () => {
    window.removeEventListener('message', handleMessage);
  };
};
