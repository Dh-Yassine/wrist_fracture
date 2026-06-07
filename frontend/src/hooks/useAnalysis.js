import { useCallback, useState } from 'react';
import { analyzeExamen } from '../api/detection';

function parseApiError(err) {
  const data = err?.response?.data;
  if (data?.errors) {
    if (typeof data.errors === 'object') {
      return Object.values(data.errors).flat().join(' ');
    }
    return String(data.errors);
  }
  if (data?.error) return data.error;
  return err?.message || 'Analysis failed';
}

export function useAnalysis() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submitAnalysis = useCallback(async ({ nomPatient, lateralite = 'G', fichiers }) => {
    setLoading(true);
    setError(null);

    try {
      const examen = await analyzeExamen({
        nomPatient,
        lateralite,
        fichiers,
      });
      return examen.id;
    } catch (err) {
      const message = parseApiError(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submitAnalysis, loading, error };
}
