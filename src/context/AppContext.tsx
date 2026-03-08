import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { HajjPackage, Application, SiteSettings, FormField, defaultSettings } from '@/data/types';
import { supabase } from '@/integrations/supabase/client';

interface AppContextType {
  packages: HajjPackage[];
  applications: Application[];
  settings: SiteSettings;
  formFields: FormField[];
  isAdmin: boolean;
  loading: boolean;
  addPackage: (pkg: Omit<HajjPackage, 'id'>) => Promise<void>;
  updatePackage: (id: string, pkg: Partial<HajjPackage>) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
  addApplication: (app: Omit<Application, 'id' | 'status' | 'createdAt' | 'trackingId'>) => Promise<Application>;
  updateApplicationStatus: (id: string, status: Application['status']) => Promise<void>;
  updateApplicationNotes: (id: string, notes: string) => Promise<void>;
  updateSettings: (settings: Partial<SiteSettings>) => void;
  setFormFields: (fields: FormField[]) => void;
  addFormField: (field: Omit<FormField, 'id' | 'order'>) => Promise<void>;
  updateFormField: (id: string, field: Partial<FormField>) => Promise<void>;
  deleteFormField: (id: string) => Promise<void>;
  login: (password: string) => boolean;
  logout: () => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const generateTrackingId = () => {
  const prefix = 'HAJJ';
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
};

// Map DB row to app type
const mapDbPackage = (row: any): HajjPackage => ({
  id: row.id,
  name: row.name,
  price: Number(row.price),
  duration: row.duration,
  description: row.description,
  facilities: row.facilities || [],
  featured: row.featured,
  image: row.image,
});

const mapDbApplication = (row: any): Application => ({
  id: row.id,
  trackingId: row.tracking_id,
  packageId: row.package_id,
  data: row.data as Record<string, string>,
  status: row.status as Application['status'],
  createdAt: row.created_at,
  adminNotes: row.admin_notes || '',
});

const mapDbFormField = (row: any): FormField => ({
  id: row.id,
  label: row.label,
  type: row.type as FormField['type'],
  placeholder: row.placeholder,
  required: row.required,
  options: row.options || undefined,
  halfWidth: row.half_width,
  order: row.field_order,
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [packages, setPackages] = useState<HajjPackage[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [formFields, setFormFieldsState] = useState<FormField[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [pkgRes, appRes, fieldRes] = await Promise.all([
        supabase.from('packages').select('*').order('created_at'),
        supabase.from('applications').select('*').order('created_at', { ascending: false }),
        supabase.from('form_fields').select('*').order('field_order'),
      ]);

      if (pkgRes.data) setPackages(pkgRes.data.map(mapDbPackage));
      if (appRes.data) setApplications(appRes.data.map(mapDbApplication));
      if (fieldRes.data) setFormFieldsState(fieldRes.data.map(mapDbFormField));
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addPackage = useCallback(async (pkg: Omit<HajjPackage, 'id'>) => {
    const { data, error } = await supabase.from('packages').insert({
      name: pkg.name,
      price: pkg.price,
      duration: pkg.duration,
      description: pkg.description,
      facilities: pkg.facilities,
      featured: pkg.featured,
      image: pkg.image,
    }).select().single();
    if (data) setPackages(prev => [...prev, mapDbPackage(data)]);
    if (error) console.error('addPackage error:', error);
  }, []);

  const updatePackage = useCallback(async (id: string, pkg: Partial<HajjPackage>) => {
    const updateData: any = {};
    if (pkg.name !== undefined) updateData.name = pkg.name;
    if (pkg.price !== undefined) updateData.price = pkg.price;
    if (pkg.duration !== undefined) updateData.duration = pkg.duration;
    if (pkg.description !== undefined) updateData.description = pkg.description;
    if (pkg.facilities !== undefined) updateData.facilities = pkg.facilities;
    if (pkg.featured !== undefined) updateData.featured = pkg.featured;
    if (pkg.image !== undefined) updateData.image = pkg.image;

    const { error } = await supabase.from('packages').update(updateData).eq('id', id);
    if (!error) setPackages(prev => prev.map(p => p.id === id ? { ...p, ...pkg } : p));
    if (error) console.error('updatePackage error:', error);
  }, []);

  const deletePackage = useCallback(async (id: string) => {
    const { error } = await supabase.from('packages').delete().eq('id', id);
    if (!error) setPackages(prev => prev.filter(p => p.id !== id));
    if (error) console.error('deletePackage error:', error);
  }, []);

  const addApplication = useCallback(async (app: Omit<Application, 'id' | 'status' | 'createdAt' | 'trackingId'>): Promise<Application> => {
    const trackingId = generateTrackingId();
    const { data, error } = await supabase.from('applications').insert({
      tracking_id: trackingId,
      package_id: app.packageId,
      data: app.data as any,
      status: 'pending',
    }).select().single();

    if (error) {
      console.error('addApplication error:', error);
      // Return fallback
      const fallback: Application = {
        id: Date.now().toString(),
        trackingId,
        packageId: app.packageId,
        data: app.data,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      return fallback;
    }

    const newApp = mapDbApplication(data);
    setApplications(prev => [newApp, ...prev]);
    return newApp;
  }, []);

  const updateApplicationStatus = useCallback(async (id: string, status: Application['status']) => {
    const { error } = await supabase.from('applications').update({ status }).eq('id', id);
    if (!error) setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    if (error) console.error('updateApplicationStatus error:', error);
  }, []);

  const updateApplicationNotes = useCallback(async (id: string, notes: string) => {
    const { error } = await supabase.from('applications').update({ admin_notes: notes } as any).eq('id', id);
    if (!error) setApplications(prev => prev.map(a => a.id === id ? { ...a, adminNotes: notes } : a));
    if (error) console.error('updateApplicationNotes error:', error);
  }, []);

  const updateSettingsHandler = useCallback((newSettings: Partial<SiteSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const setFormFields = useCallback((fields: FormField[]) => {
    setFormFieldsState(fields);
  }, []);

  const addFormField = useCallback(async (field: Omit<FormField, 'id' | 'order'>) => {
    const maxOrder = formFields.length > 0 ? Math.max(...formFields.map(f => f.order)) : 0;
    const { data, error } = await supabase.from('form_fields').insert({
      label: field.label,
      type: field.type,
      placeholder: field.placeholder,
      required: field.required,
      options: field.options || null,
      half_width: field.halfWidth || false,
      field_order: maxOrder + 1,
    }).select().single();
    if (data) setFormFieldsState(prev => [...prev, mapDbFormField(data)]);
    if (error) console.error('addFormField error:', error);
  }, [formFields]);

  const updateFormField = useCallback(async (id: string, field: Partial<FormField>) => {
    const updateData: any = {};
    if (field.label !== undefined) updateData.label = field.label;
    if (field.type !== undefined) updateData.type = field.type;
    if (field.placeholder !== undefined) updateData.placeholder = field.placeholder;
    if (field.required !== undefined) updateData.required = field.required;
    if (field.options !== undefined) updateData.options = field.options;
    if (field.halfWidth !== undefined) updateData.half_width = field.halfWidth;
    if (field.order !== undefined) updateData.field_order = field.order;

    const { error } = await supabase.from('form_fields').update(updateData).eq('id', id);
    if (!error) setFormFieldsState(prev => prev.map(f => f.id === id ? { ...f, ...field } : f));
    if (error) console.error('updateFormField error:', error);
  }, []);

  const deleteFormField = useCallback(async (id: string) => {
    const { error } = await supabase.from('form_fields').delete().eq('id', id);
    if (!error) setFormFieldsState(prev => prev.filter(f => f.id !== id));
    if (error) console.error('deleteFormField error:', error);
  }, []);

  const login = useCallback((password: string) => {
    if (password === 'rafi.01721') {
      setIsAdmin(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => setIsAdmin(false), []);

  return (
    <AppContext.Provider value={{
      packages, applications, settings, formFields, isAdmin, loading,
      addPackage, updatePackage, deletePackage,
      addApplication, updateApplicationStatus, updateApplicationNotes,
      updateSettings: updateSettingsHandler,
      setFormFields, addFormField, updateFormField, deleteFormField,
      login, logout, refreshData: fetchAll,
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
