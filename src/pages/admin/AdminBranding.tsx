import { useState, useRef } from 'react';
import { Upload, X, Plus, Palette, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export default function AdminBranding() {
  const { settings, updateSettings } = useApp();
  const { toast } = useToast();
  const [uploading, setUploading] = useState<string | null>(null);
  const [form, setForm] = useState({
    logoUrl: settings.logoUrl || '',
    faviconUrl: settings.faviconUrl || '',
    heroSlides: settings.heroSlides || [],
    colors: settings.colors || { primary: '150 63% 18%', secondary: '43 55% 55%', gold: '43 55% 55%' },
  });
  const logoRef = useRef<HTMLInputElement>(null);
  const faviconRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File, folder: string): Promise<string | null> => {
    const ext = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('site-assets').upload(fileName, file, { upsert: true });
    if (error) {
      console.error('Upload error:', error);
      toast({ title: 'আপলোড ব্যর্থ হয়েছে', variant: 'destructive' });
      return null;
    }
    const { data: urlData } = supabase.storage.from('site-assets').getPublicUrl(fileName);
    return urlData.publicUrl;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'favicon' | 'hero') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'ফাইল সাইজ ৫MB এর বেশি হতে পারবে না', variant: 'destructive' });
      return;
    }
    setUploading(type);
    const url = await uploadFile(file, type === 'hero' ? 'hero' : type);
    if (url) {
      if (type === 'logo') setForm(f => ({ ...f, logoUrl: url }));
      else if (type === 'favicon') setForm(f => ({ ...f, faviconUrl: url }));
      else if (type === 'hero') setForm(f => ({ ...f, heroSlides: [...f.heroSlides, url] }));
    }
    setUploading(null);
    e.target.value = '';
  };

  const removeHeroSlide = (index: number) => {
    setForm(f => ({ ...f, heroSlides: f.heroSlides.filter((_, i) => i !== index) }));
  };

  const hslToHex = (hsl: string) => {
    const parts = hsl.split(' ');
    if (parts.length !== 3) return '#166534';
    const h = parseFloat(parts[0]);
    const s = parseFloat(parts[1]) / 100;
    const l = parseFloat(parts[2]) / 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const hexToHsl = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break;
        case g: h = ((b - r) / d + 2) * 60; break;
        case b: h = ((r - g) / d + 4) * 60; break;
      }
    }
    return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  const handleSave = () => {
    updateSettings(form);
    toast({ title: 'ব্র্যান্ডিং সেটিংস সেভ হয়েছে!' });
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-xl font-semibold text-foreground mb-6">ব্র্যান্ডিং ও কাস্টমাইজেশন</h2>

      <div className="space-y-6">
        {/* Logo */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-display font-semibold text-foreground border-b pb-2 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-secondary" /> লোগো
          </h3>
          <div className="flex items-center gap-4">
            {form.logoUrl ? (
              <div className="relative">
                <img src={form.logoUrl} alt="Logo" className="h-16 w-16 object-contain rounded border" />
                <button onClick={() => setForm(f => ({ ...f, logoUrl: '' }))} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="h-16 w-16 rounded border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1">
              <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'logo')} />
              <Button variant="outline" size="sm" onClick={() => logoRef.current?.click()} disabled={uploading === 'logo'}>
                {uploading === 'logo' ? 'আপলোড হচ্ছে...' : 'লোগো আপলোড করুন'}
              </Button>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG (সর্বোচ্চ 5MB)</p>
            </div>
          </div>
        </div>

        {/* Favicon */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-display font-semibold text-foreground border-b pb-2 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-secondary" /> ফেভিকন
          </h3>
          <div className="flex items-center gap-4">
            {form.faviconUrl ? (
              <div className="relative">
                <img src={form.faviconUrl} alt="Favicon" className="h-10 w-10 object-contain rounded border" />
                <button onClick={() => setForm(f => ({ ...f, faviconUrl: '' }))} className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="h-10 w-10 rounded border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                <Upload className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1">
              <input ref={faviconRef} type="file" accept="image/png,image/ico,image/x-icon,image/svg+xml" className="hidden" onChange={e => handleFileUpload(e, 'favicon')} />
              <Button variant="outline" size="sm" onClick={() => faviconRef.current?.click()} disabled={uploading === 'favicon'}>
                {uploading === 'favicon' ? 'আপলোড হচ্ছে...' : 'ফেভিকন আপলোড করুন'}
              </Button>
              <p className="text-xs text-muted-foreground mt-1">ICO, PNG, SVG (32x32 বা 64x64 প্রস্তাবিত)</p>
            </div>
          </div>
        </div>

        {/* Hero Slides */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-display font-semibold text-foreground border-b pb-2 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-secondary" /> হিরো স্লাইডার ইমেজ
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {form.heroSlides.map((url, i) => (
              <div key={i} className="relative aspect-video rounded border overflow-hidden group">
                <img src={url} alt={`Slide ${i + 1}`} className="w-full h-full object-cover" />
                <button onClick={() => removeHeroSlide(i)} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="h-3 w-3" />
                </button>
                <span className="absolute bottom-1 left-1 bg-foreground/70 text-background text-xs px-2 py-0.5 rounded">{i + 1}</span>
              </div>
            ))}
            <div className="aspect-video rounded border-2 border-dashed border-muted-foreground/30 flex items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => heroRef.current?.click()}>
              <div className="text-center">
                <Plus className="h-6 w-6 text-muted-foreground mx-auto" />
                <span className="text-xs text-muted-foreground">{uploading === 'hero' ? 'আপলোড হচ্ছে...' : 'ইমেজ যোগ করুন'}</span>
              </div>
            </div>
          </div>
          <input ref={heroRef} type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, 'hero')} />
          <p className="text-xs text-muted-foreground">একাধিক ইমেজ যোগ করুন - অটোমেটিক স্লাইড হবে। খালি রাখলে ডিফল্ট ইমেজ দেখাবে।</p>
        </div>

        {/* Colors */}
        <div className="bg-card border rounded-lg p-6 space-y-4">
          <h3 className="font-display font-semibold text-foreground border-b pb-2 flex items-center gap-2">
            <Palette className="h-5 w-5 text-secondary" /> সাইটের রং কাস্টমাইজ
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>প্রাইমারি রং (গ্রিন)</Label>
              <div className="flex items-center gap-2">
                <input type="color" value={hslToHex(form.colors.primary)}
                  onChange={e => setForm(f => ({ ...f, colors: { ...f.colors, primary: hexToHsl(e.target.value) } }))}
                  className="h-10 w-14 rounded border cursor-pointer" />
                <span className="text-xs text-muted-foreground font-mono">{form.colors.primary}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>সেকেন্ডারি রং (গোল্ড)</Label>
              <div className="flex items-center gap-2">
                <input type="color" value={hslToHex(form.colors.secondary)}
                  onChange={e => setForm(f => ({ ...f, colors: { ...f.colors, secondary: hexToHsl(e.target.value) } }))}
                  className="h-10 w-14 rounded border cursor-pointer" />
                <span className="text-xs text-muted-foreground font-mono">{form.colors.secondary}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>অ্যাকসেন্ট রং</Label>
              <div className="flex items-center gap-2">
                <input type="color" value={hslToHex(form.colors.gold)}
                  onChange={e => setForm(f => ({ ...f, colors: { ...f.colors, gold: hexToHsl(e.target.value) } }))}
                  className="h-10 w-14 rounded border cursor-pointer" />
                <span className="text-xs text-muted-foreground font-mono">{form.colors.gold}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 items-center p-3 rounded bg-muted">
            <div className="h-8 w-8 rounded" style={{ background: `hsl(${form.colors.primary})` }} />
            <div className="h-8 w-8 rounded" style={{ background: `hsl(${form.colors.secondary})` }} />
            <div className="h-8 w-8 rounded" style={{ background: `hsl(${form.colors.gold})` }} />
            <span className="text-xs text-muted-foreground ml-2">প্রিভিউ</span>
          </div>
        </div>

        <Button variant="gold" size="lg" className="w-full" onClick={handleSave}>সেভ করুন</Button>
      </div>
    </div>
  );
}
