const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Health check to verify backend is running
 */
export const healthCheck = async (): Promise<{
  status: string;
  timestamp: string;
  service: string;
}> => {
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) {
    throw new Error('Backend health check failed');
  }
  return response.json();
};

/**
 * Validate a design (screenshot or Figma URL)
 * This will be implemented in later phases
 */
export const validateDesign = async (data: {
  type: 'screenshot' | 'figma';
  data: string;
}): Promise<any> => {
  const response = await fetch(`${API_URL}/api/validate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Design validation failed');
  }

  return response.json();
};
