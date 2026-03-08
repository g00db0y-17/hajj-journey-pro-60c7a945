import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';

export default function DynamicBranding() {
  const { settings } = useApp();

  // Apply dynamic colors
  useEffect(() => {
    const root = document.documentElement;
    if (settings.colors?.primary) {
      root.style.setProperty('--primary', settings.colors.primary);
      root.style.setProperty('--ring', settings.colors.primary);

      // Derive dark green
      const parts = settings.colors.primary.split(' ');
      if (parts.length === 3) {
        const h = parts[0];
        const s = parts[1];
        root.style.setProperty('--green-dark', `${h} ${s} 12%`);
        root.style.setProperty('--green-light', `${h} 30% 95%`);
        root.style.setProperty('--sidebar-background', `${h} ${s} 12%`);
        root.style.setProperty('--sidebar-accent', `${h} 40% 20%`);
        root.style.setProperty('--sidebar-border', `${h} 40% 20%`);
      }
    }
    if (settings.colors?.secondary) {
      root.style.setProperty('--secondary', settings.colors.secondary);
      root.style.setProperty('--gold', settings.colors.secondary);
      root.style.setProperty('--sidebar-primary', settings.colors.secondary);
      root.style.setProperty('--sidebar-ring', settings.colors.secondary);

      const parts = settings.colors.secondary.split(' ');
      if (parts.length === 3) {
        const h = parts[0];
        root.style.setProperty('--accent', `${h} 70% 88%`);
        root.style.setProperty('--gold-light', `${h} 70% 88%`);
        root.style.setProperty('--gold-dark', `${h} 55% 40%`);
      }
    }
  }, [settings.colors]);

  // Apply dynamic favicon
  useEffect(() => {
    if (settings.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings.faviconUrl]);

  // Apply dynamic title
  useEffect(() => {
    if (settings.agencyName) {
      document.title = `${settings.agencyName} | Premium Hajj Packages`;
    }
  }, [settings.agencyName]);

  return null;
}
