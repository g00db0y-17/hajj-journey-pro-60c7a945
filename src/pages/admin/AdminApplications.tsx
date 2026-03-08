import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';

export default function AdminApplications() {
  const { applications, packages, formFields, updateApplicationStatus } = useApp();
  const { toast } = useToast();

  const handleStatusChange = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    await updateApplicationStatus(id, status);
    toast({ title: `Application ${status}` });
  };

  const getFieldLabel = (fieldId: string) => {
    const field = formFields.find(f => f.id === fieldId);
    return field?.label || fieldId;
  };

  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-foreground mb-6">Applications</h2>

      {applications.length === 0 ? (
        <div className="bg-card border rounded-lg p-10 text-center">
          <p className="text-muted-foreground">No applications received yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => {
            const pkg = packages.find(p => p.id === app.packageId);
            return (
              <div key={app.id} className="bg-card border rounded-lg p-5">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  {/* Show all dynamic fields */}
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
