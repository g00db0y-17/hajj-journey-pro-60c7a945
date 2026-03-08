import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { Search, CheckCircle, Clock, XCircle, Package } from 'lucide-react';

export default function TrackApplicationPage() {
  const { applications, packages } = useApp();
  const [trackingId, setTrackingId] = useState('');
  const [searched, setSearched] = useState(false);

  const app = applications.find(a => a.trackingId === trackingId.trim());
  const pkg = app ? packages.find(p => p.id === app.packageId) : null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };

  const statusConfig = {
    pending: { icon: Clock, label: 'Under Review', color: 'text-yellow-600 bg-yellow-50 border-yellow-200', step: 1 },
    approved: { icon: CheckCircle, label: 'Approved', color: 'text-green-600 bg-green-50 border-green-200', step: 2 },
    rejected: { icon: XCircle, label: 'Rejected', color: 'text-red-600 bg-red-50 border-red-200', step: 0 },
  };

  const steps = [
    { label: 'Submitted', done: true },
    { label: 'Under Review', done: app?.status === 'pending' || app?.status === 'approved' },
    { label: 'Approved', done: app?.status === 'approved' },
  ];

  return (
    <div>
      <section className="green-gradient text-primary-foreground py-16">
        <div className="container text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Track Your Application</h1>
          <p className="text-primary-foreground/70">Enter your tracking ID to check your application status</p>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container max-w-xl">
          <form onSubmit={handleSearch} className="flex gap-3 mb-10">
            <Input
              value={trackingId}
              onChange={e => { setTrackingId(e.target.value); setSearched(false); }}
              placeholder="Enter Tracking ID (e.g., HAJJ-2026-ABC123)"
              className="font-mono text-lg h-12"
            />
            <Button type="submit" variant="gold" size="lg">
              <Search className="h-5 w-5" />
            </Button>
          </form>

          {searched && !app && (
            <div className="text-center py-12 bg-card border rounded-lg">
              <XCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Application Not Found</h3>
              <p className="text-muted-foreground">Please check your tracking ID and try again.</p>
            </div>
          )}

          {app && (
            <div className="space-y-6">
              {/* Status Card */}
              <div className={`border-2 rounded-lg p-6 ${statusConfig[app.status].color}`}>
                <div className="flex items-center gap-3">
                  {(() => { const Icon = statusConfig[app.status].icon; return <Icon className="h-8 w-8" />; })()}
                  <div>
                    <p className="text-sm font-medium opacity-80">Application Status</p>
                    <h2 className="text-2xl font-bold">{statusConfig[app.status].label}</h2>
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              {app.status !== 'rejected' && (
                <div className="bg-card border rounded-lg p-6">
                  <h3 className="font-semibold text-foreground mb-4">Progress</h3>
                  <div className="flex items-center justify-between">
                    {steps.map((step, i) => (
                      <div key={step.label} className="flex items-center flex-1">
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                            step.done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          }`}>
                            {step.done ? '✓' : i + 1}
                          </div>
                          <p className={`text-xs mt-2 ${step.done ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                            {step.label}
                          </p>
                        </div>
                        {i < steps.length - 1 && (
                          <div className={`flex-1 h-1 mx-2 rounded ${step.done ? 'bg-primary' : 'bg-muted'}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Details */}
              <div className="bg-card border rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-4">Application Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Tracking ID</p>
                    <p className="font-mono font-bold text-foreground">{app.trackingId}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Submitted On</p>
                    <p className="font-semibold text-foreground">{new Date(app.createdAt).toLocaleDateString()}</p>
                  </div>
                  {pkg && (
                    <>
                      <div>
                        <p className="text-muted-foreground">Package</p>
                        <p className="font-semibold text-foreground flex items-center gap-1">
                          <Package className="h-4 w-4" /> {pkg.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Price</p>
                        <p className="font-semibold text-foreground">${pkg.price.toLocaleString()}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}