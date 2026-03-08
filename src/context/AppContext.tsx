import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { HajjPackage, Application, SiteSettings, FormField, defaultPackages, defaultSettings, defaultFormFields } from '@/data/types';

interface AppContextType {
  packages: HajjPackage[];
  applications: Application[];
  settings: SiteSettings;
  formFields: FormField[];
  isAdmin: boolean;
  addPackage: (pkg: Omit<HajjPackage, 'id'>) => void;
  updatePackage: (id: string, pkg: Partial<HajjPackage>) => void;
  deletePackage: (id: string) => void;
  addApplication: (app: Omit<Application, 'id' | 'status' | 'createdAt' | 'trackingId'>) => Application;
  updateApplicationStatus: (id: string, status: Application['status']) => void;
  updateSettings: (settings: Partial<SiteSettings>) => void;
  setFormFields: (fields: FormField[]) => void;
  addFormField: (field: Omit<FormField, 'id' | 'order'>) => void;
  updateFormField: (id: string, field: Partial<FormField>) => void;
  deleteFormField: (id: string) => void;
  login: (password: string) => boolean;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [packages, setPackages] = useState<HajjPackage[]>(defaultPackages);
  const [applications, setApplications] = useState<Application[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [formFields, setFormFieldsState] = useState<FormField[]>(defaultFormFields);
  const [isAdmin, setIsAdmin] = useState(false);

  const addPackage = useCallback((pkg: Omit<HajjPackage, 'id'>) => {
    setPackages(prev => [...prev, { ...pkg, id: Date.now().toString() }]);
  }, []);

  const updatePackage = useCallback((id: string, pkg: Partial<HajjPackage>) => {
    setPackages(prev => prev.map(p => p.id === id ? { ...p, ...pkg } : p));
  }, []);

  const deletePackage = useCallback((id: string) => {
    setPackages(prev => prev.filter(p => p.id !== id));
  }, []);

  const generateTrackingId = () => {
    const prefix = 'HAJJ';
    const year = new Date().getFullYear();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${year}-${random}`;
  };

  const addApplication = useCallback((app: Omit<Application, 'id' | 'status' | 'createdAt' | 'trackingId'>) => {
    const newApp: Application = {
      ...app,
      id: Date.now().toString(),
      trackingId: generateTrackingId(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setApplications(prev => [...prev, newApp]);
    return newApp;
  }, []);

  const updateApplicationStatus = useCallback((id: string, status: Application['status']) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  }, []);

  const updateSettingsHandler = useCallback((newSettings: Partial<SiteSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const setFormFields = useCallback((fields: FormField[]) => {
    setFormFieldsState(fields);
  }, []);

  const addFormField = useCallback((field: Omit<FormField, 'id' | 'order'>) => {
    setFormFieldsState(prev => {
      const maxOrder = prev.length > 0 ? Math.max(...prev.map(f => f.order)) : 0;
      return [...prev, { ...field, id: Date.now().toString(), order: maxOrder + 1 }];
    });
  }, []);

  const updateFormField = useCallback((id: string, field: Partial<FormField>) => {
    setFormFieldsState(prev => prev.map(f => f.id === id ? { ...f, ...field } : f));
  }, []);

  const deleteFormField = useCallback((id: string) => {
    setFormFieldsState(prev => prev.filter(f => f.id !== id));
  }, []);

  const login = useCallback((password: string) => {
    if (password === 'admin123') {
      setIsAdmin(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => setIsAdmin(false), []);

  return (
    <AppContext.Provider value={{
      packages, applications, settings, formFields, isAdmin,
      addPackage, updatePackage, deletePackage,
      addApplication, updateApplicationStatus,
      updateSettings: updateSettingsHandler,
      setFormFields, addFormField, updateFormField, deleteFormField,
      login, logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
