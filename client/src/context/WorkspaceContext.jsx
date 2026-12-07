import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredWorkspaceToken, setStoredWorkspaceToken } from '../lib/api.js';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((messageOrPayload, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const payload =
      typeof messageOrPayload === 'object' && messageOrPayload !== null
        ? {
            id,
            title: messageOrPayload.title || '',
            message: messageOrPayload.description || messageOrPayload.message || '',
            type: messageOrPayload.type || type,
          }
        : { id, title: '', message: messageOrPayload, type };
    setToasts((prev) => [...prev, payload]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const data = await api.getProfile();
      setProfile(data.profile);
      return data.profile;
    } catch (err) {
      if (err.status === 401) {
        setStoredWorkspaceToken('');
        await api.initWorkspace();
        const data = await api.getProfile();
        setProfile(data.profile);
        return data.profile;
      }
      throw err;
    }
  }, []);

  const bootstrap = useCallback(async () => {
    try {
      setError('');
      if (!getStoredWorkspaceToken()) {
        await api.initWorkspace();
      } else {
        // Validate existing token or seamlessly rotate if missing from DB
        try {
          await api.initWorkspace();
        } catch {
          setStoredWorkspaceToken('');
          await api.initWorkspace();
        }
      }
      await refreshProfile();
    } catch (err) {
      setError(err.message || 'Could not initialize workspace. Please check API connection.');
    } finally {
      setReady(true);
    }
  }, [refreshProfile]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const updateProfile = useCallback(
    async (payload) => {
      const data = await api.saveProfile(payload);
      setProfile(data.profile);
      return data.profile;
    },
    []
  );

  const resetWorkspace = useCallback(async () => {
    await api.resetWorkspace();
    const fresh = await refreshProfile();
    notify('Workspace reset — started a fresh isolated session.', 'info');
    return fresh;
  }, [refreshProfile, notify]);

  return (
    <WorkspaceContext.Provider
      value={{
        ready,
        error,
        profile,
        setProfile,
        refreshProfile,
        updateProfile,
        resetWorkspace,
        retryBootstrap: bootstrap,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
