import { useCallback, useEffect, useState } from 'react';
import { settingsApi } from '../services/settingsApi';
import type { StoreSettings } from '../types';

export function usePublicSettings() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { setSettings(await settingsApi.getPublicSettings()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Store details are unavailable.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return { settings, loading, error, refresh };
}
