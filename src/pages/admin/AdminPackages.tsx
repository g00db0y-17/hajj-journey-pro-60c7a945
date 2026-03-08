import { useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import { HajjPackage } from '@/data/types';

interface PackageForm {
  name: string;
  price: string;
  duration: string;
  description: string;
  facilities: string;
  featured: boolean;
}

const emptyForm: PackageForm = { name: '', price: '', duration: '', description: '', facilities: '', featured: false };

export default function AdminPackages() {
  const { packages, addPackage, updatePackage, deletePackage } = useApp();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<PackageForm>(emptyForm);

  const openNew = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };

  const openEdit = (pkg: HajjPackage) => {
    setForm({
      name: pkg.name,
      price: pkg.price.toString(),
      duration: pkg.duration,
      description: pkg.description,
      facilities: pkg.facilities.join('\n'),
      featured: pkg.featured,
    });
    setEditId(pkg.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      price: Number(form.price),
      duration: form.duration,
      description: form.description,
      facilities: form.facilities.split('\n').map(f => f.trim()).filter(Boolean),
      featured: form.featured,
    };

    if (editId) {
      await updatePackage(editId, data);
      toast({ title: 'Package updated' });
    } else {
      await addPackage(data);
      toast({ title: 'Package added' });
    }
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    await deletePackage(id);
    toast({ title: 'Package deleted' });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl font-semibold text-foreground">Manage Packages</h2>
        <Button variant="gold" onClick={openNew}><Plus className="h-4 w-4" /> Add Package</Button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-foreground">{editId ? 'Edit' : 'Add'} Package</h3>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Package Name</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Price ($)</Label>
                  <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Duration</Label>
                  <Input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="e.g. 21 Days" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} required />
              </div>
              <div className="space-y-2">
                <Label>Facilities (one per line)</Label>
                <Textarea value={form.facilities} onChange={e => setForm(f => ({ ...f, facilities: e.target.value }))} rows={4} placeholder="5-Star Hotel&#10;Private Transport&#10;Visa Processing" required />
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.featured} onCheckedChange={v => setForm(f => ({ ...f, featured: v }))} />
                <Label>Featured Package</Label>
              </div>
              <Button type="submit" variant="gold" className="w-full">{editId ? 'Update' : 'Add'} Package</Button>
            </form>
          </div>
        </div>
      )}

      {/* Packages List */}
      <div className="space-y-4">
        {packages.map(pkg => (
          <div key={pkg.id} className="bg-card border rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">{pkg.name}</h3>
                {pkg.featured && <span className="gold-gradient text-foreground text-xs px-2 py-0.5 rounded-full font-medium">Featured</span>}
              </div>
              <p className="text-sm text-muted-foreground">{pkg.duration} · ${pkg.price.toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => openEdit(pkg)}><Edit className="h-4 w-4" /> Edit</Button>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(pkg.id)}><Trash2 className="h-4 w-4" /> Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
