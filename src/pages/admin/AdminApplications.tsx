import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';

export default function AdminApplications() {
  const { applications, packages, formFields, updateApplicationStatus } = useApp();
  const { toast } = useToast();
  const [search, setSearch] = useState('');

  const handleStatusChange = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    await updateApplicationStatus(id, status);
    toast({ title: `Application ${status}` });
  };

  const getFieldLabel = (fieldId: string) => {
    const field = formFields.find(f => f.id === fieldId);
    return field?.label || fieldId;
  };

  const filtered = applications.filter(app => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const name = (app.data?.fullName || '').toLowerCase();
    const phone = (app.data?.phone || '').toLowerCase();
    const trackId = (app.trackingId || '').toLowerCase();
    return trackId.includes(q) || name.includes(q) || phone.includes(q);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="font-display text-xl font-semibold text-foreground">Applications</h2>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Tracking ID, Name or Phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-card border rounded-lg p-10 text-center">
          <p className="text-muted-foreground">
            {search ? 'No applications found matching your search.' : 'No applications received yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(app => {
            const pkg = packages.find(p => p.id === app.packageId);
            return (
              <div key={app.id} className="bg-card border rounded-lg p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground">{app.trackingId}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  {Object.entries(app.data).filter(([key]) => key !== 'selectedPackage').map(([key, value]) => (
                    <div key={key}>
                      <p className="text-xs text-muted-foreground">{getFieldLabel(key)}</p>
                      {value && value.startsWith('data:image') ? (
                        <img src={value} alt={getFieldLabel(key)} className="w-20 h-20 object-cover rounded border mt-1" />
                      ) : value && value.startsWith('data:') ? (
                        <a href={value} download className="text-sm font-medium text-primary underline">Download File</a>
                      ) : (
                        <p className="text-sm font-medium text-foreground">{value || '—'}</p>
                      )}
                    </div>
                  ))}
                  <div>
                    <p className="text-xs text-muted-foreground">Package</p>
                    <p className="text-sm font-medium text-foreground">{pkg?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Date</p>
                    <p className="text-sm text-foreground">{new Date(app.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t">
                  <Select value={app.status} onValueChange={(v) => handleStatusChange(app.id, v as any)}>
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
