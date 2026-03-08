import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Download, Search, Copy, MessageCircle } from 'lucide-react';
import { Application } from '@/data/types';
import jsPDF from 'jspdf';

export default function ApplyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { packages, formFields, applications, addApplication, settings } = useApp();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<Application | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [selectedPackage, setSelectedPackage] = useState(id || '');
  const [checking, setChecking] = useState(false);
  const sortedFields = [...formFields].sort((a, b) => a.order - b.order);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const field of sortedFields) {
      if (field.required && !formData[field.id] && field.type !== 'file') {
        toast({ title: `Please fill ${field.label}`, variant: 'destructive' });
        return;
      }
    }
    if (!selectedPackage) {
      toast({ title: 'Please select a package', variant: 'destructive' });
      return;
    }

    // Duplicate check using configured field (e.g. passportNumber)
    const checkField = settings.duplicateCheckField || 'passportNumber';
    const checkValue = formData[checkField]?.trim();
    if (checkValue) {
      const existing = applications.find(app => {
        const fieldVal = app.data?.[checkField]?.trim();
        if (fieldVal?.toLowerCase() !== checkValue.toLowerCase()) return false;
        
        // If pending - block
        if (app.status === 'pending') return true;
        // If rejected - allow reapply
        if (app.status === 'rejected') return false;
        // If approved - check cooldown
        if (app.status === 'approved') {
          const approvedDate = new Date(app.createdAt);
          const cooldownMonths = settings.reapplyCooldownMonths || 3;
          const cooldownEnd = new Date(approvedDate);
          cooldownEnd.setMonth(cooldownEnd.getMonth() + cooldownMonths);
          return new Date() < cooldownEnd;
        }
        return false;
      });

      if (existing) {
        const statusMsg = existing.status === 'pending'
          ? 'আপনার আগের আবেদন এখনও প্রক্রিয়াধীন আছে। অনুগ্রহ করে অপেক্ষা করুন।'
          : `আপনার আবেদন ইতিমধ্যে অনুমোদিত হয়েছে। ${settings.reapplyCooldownMonths || 3} মাস পর আবার আবেদন করতে পারবেন।`;
        toast({ title: 'ডুপ্লিকেট আবেদন!', description: statusMsg, variant: 'destructive' });
        return;
      }
    }
    const newApp = await addApplication({ packageId: selectedPackage, data: { ...formData, selectedPackage } });
    setSubmittedApp(newApp);
    setSubmitted(true);
    toast({ title: 'Application Submitted!', description: 'We will contact you shortly.' });

    // Auto-open WhatsApp to notify admin
    const pkg = packages.find(p => p.id === selectedPackage);
    const adminPhone = settings.phone.replace(/\s+/g, '').replace('+', '');
    const adminMsg = [
      `🕋 *নতুন হজ্জ আবেদন!*`,
      ``,
      `━━━━━━━━━━━━━━━━━━`,
      `📋 *ট্র্যাকিং আইডি:* ${newApp.trackingId}`,
      `👤 *নাম:* ${formData.fullName || 'N/A'}`,
      `📞 *ফোন:* ${formData.phone || 'N/A'}`,
      `📧 *ইমেইল:* ${formData.email || 'N/A'}`,
      `🛂 *পাসপোর্ট:* ${formData.passportNumber || 'N/A'}`,
      `━━━━━━━━━━━━━━━━━━`,
      `📦 *প্যাকেজ:* ${pkg?.name || 'N/A'}`,
      `💰 *মূল্য:* $${pkg?.price?.toLocaleString() || 'N/A'}`,
      `⏳ *সময়কাল:* ${pkg?.duration || 'N/A'}`,
      `━━━━━━━━━━━━━━━━━━`,
      `📅 *তারিখ:* ${new Date().toLocaleDateString('bn-BD')}`,
      `⏰ *সময়:* ${new Date().toLocaleTimeString('bn-BD')}`,
      ``,
      `✅ অনুগ্রহ করে দ্রুত পর্যালোচনা করুন।`,
      ``,
      `— ${settings.agencyName}`,
    ].join('\n');
    window.open(`https://wa.me/${adminPhone}?text=${encodeURIComponent(adminMsg)}`, '_blank');
  };

  const generatePDF = () => {
    if (!submittedApp) return;
    const pkg = packages.find(p => p.id === submittedApp.packageId);
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(22, 101, 52);
    doc.text(settings.agencyName, 105, 25, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(100);
    doc.text('Application Receipt', 105, 35, { align: 'center' });
    
    // Divider
    doc.setDrawColor(22, 101, 52);
    doc.setLineWidth(0.5);
    doc.line(20, 42, 190, 42);
    
    // Tracking info
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Tracking ID: ${submittedApp.trackingId}`, 20, 55);
    doc.text(`Date: ${new Date(submittedApp.createdAt).toLocaleDateString()}`, 20, 63);
    doc.text(`Status: ${submittedApp.status.toUpperCase()}`, 20, 71);
    
    if (pkg) {
      doc.text(`Package: ${pkg.name}`, 20, 79);
      doc.text(`Price: $${pkg.price.toLocaleString()}`, 20, 87);
      doc.text(`Duration: ${pkg.duration}`, 20, 95);
    }
    
    // Divider
    doc.line(20, 102, 190, 102);
    
    // Applicant details
    doc.setFontSize(14);
    doc.setTextColor(22, 101, 52);
    doc.text('Applicant Information', 20, 115);
    
    doc.setFontSize(11);
    doc.setTextColor(0);
    let y = 125;
    for (const field of sortedFields) {
      const value = submittedApp.data[field.id];
      if (value && field.type !== 'file') {
        doc.setFont('helvetica', 'bold');
        doc.text(`${field.label}:`, 20, y);
        doc.setFont('helvetica', 'normal');
        doc.text(value, 80, y);
        y += 8;
        if (y > 270) { doc.addPage(); y = 20; }
      }
    }
    
    // Footer
    y += 15;
    doc.setDrawColor(200);
    doc.line(20, y, 190, y);
    y += 10;
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(`${settings.agencyName} | ${settings.phone} | ${settings.email}`, 105, y, { align: 'center' });
    doc.text('Track your application at our website using your Tracking ID', 105, y + 6, { align: 'center' });
    
    doc.save(`hajj-application-${submittedApp.trackingId}.pdf`);
  };

  const copyTrackingId = () => {
    if (submittedApp) {
      navigator.clipboard.writeText(submittedApp.trackingId);
      toast({ title: 'Tracking ID copied!' });
    }
  };

  const sendWhatsAppToApplicant = () => {
    if (!submittedApp) return;
    const phone = submittedApp.data?.phone?.replace(/\s+/g, '').replace('+', '');
    if (!phone) {
      toast({ title: 'Phone number not available', variant: 'destructive' });
      return;
    }
    const pkg = packages.find(p => p.id === submittedApp.packageId);
    const msg = `🕋 *Assalamu Alaikum!*%0A%0AYour Hajj application has been received successfully!%0A%0A📋 *Tracking ID:* ${submittedApp.trackingId}%0A📦 *Package:* ${pkg?.name || 'N/A'}%0A💰 *Price:* $${pkg?.price?.toLocaleString() || 'N/A'}%0A%0ATrack your application: ${window.location.origin}/track%0A%0A— ${settings.agencyName}`;
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const updateField = (fieldId: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  if (submitted && submittedApp) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-background">
        <div className="text-center max-w-lg mx-auto p-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-accent flex items-center justify-center">
            <CheckCircle className="h-10 w-10 text-secondary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Application Submitted!</h1>
          <p className="text-muted-foreground mb-6">Our team will review it and contact you within 24 hours.</p>
          
          {/* Tracking ID Card */}
          <div className="bg-card border-2 border-primary/30 rounded-lg p-6 mb-6">
            <p className="text-sm text-muted-foreground mb-2">Your Tracking ID</p>
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono text-2xl font-bold text-primary">{submittedApp.trackingId}</span>
              <Button variant="ghost" size="icon" onClick={copyTrackingId}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Save this ID to track your application status</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
            <Button variant="gold" onClick={generatePDF}>
              <Download className="h-4 w-4 mr-2" /> Download Receipt (PDF)
            </Button>
            <Button variant="outline" className="bg-green-600 hover:bg-green-700 text-white border-green-600" onClick={sendWhatsAppToApplicant}>
              <MessageCircle className="h-4 w-4 mr-2" /> Send WhatsApp Confirmation
            </Button>
            <Button variant="outline" onClick={() => navigate('/track')}>
              <Search className="h-4 w-4 mr-2" /> Track Application
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')}>Back to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  // Group fields: pair halfWidth fields together
  const renderFields = () => {
    const elements: React.ReactNode[] = [];
    let i = 0;
    while (i < sortedFields.length) {
      const field = sortedFields[i];
      const nextField = sortedFields[i + 1];

      if (field.halfWidth && nextField?.halfWidth) {
        elements.push(
          <div key={`pair-${field.id}`} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {renderSingleField(field)}
            {renderSingleField(nextField)}
          </div>
        );
        i += 2;
      } else {
        elements.push(<div key={field.id}>{renderSingleField(field)}</div>);
        i += 1;
      }
    }
    return elements;
  };

  const renderSingleField = (field: typeof sortedFields[0]) => {
    const labelEl = (
      <Label htmlFor={field.id}>{field.label} {field.required && '*'}</Label>
    );

    switch (field.type) {
      case 'textarea':
        return (
          <div className="space-y-2">
            {labelEl}
            <Textarea id={field.id} placeholder={field.placeholder} value={formData[field.id] || ''}
              onChange={e => updateField(field.id, e.target.value)} />
          </div>
        );
      case 'file':
        return (
          <div className="space-y-2">
            {labelEl}
            <Input id={field.id} type="file" accept="image/*,.pdf" className="cursor-pointer"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  if (file.size > 5 * 1024 * 1024) {
                    toast({ title: 'File too large (max 5MB)', variant: 'destructive' });
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => updateField(field.id, reader.result as string);
                  reader.readAsDataURL(file);
                }
              }}
            />
            {formData[field.id] && formData[field.id].startsWith('data:image') && (
              <img src={formData[field.id]} alt="Preview" className="w-20 h-20 object-cover rounded border" />
            )}
            <p className="text-xs text-muted-foreground">Accepted: JPG, PNG, PDF (Max 5MB)</p>
          </div>
        );
      case 'select':
        return (
          <div className="space-y-2">
            {labelEl}
            <Select value={formData[field.id] || ''} onValueChange={v => updateField(field.id, v)}>
              <SelectTrigger><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger>
              <SelectContent>
                {(field.options || []).map(opt => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      default:
        return (
          <div className="space-y-2">
            {labelEl}
            <Input id={field.id} type={field.type} placeholder={field.placeholder}
              value={formData[field.id] || ''}
              onChange={e => updateField(field.id, e.target.value)} />
          </div>
        );
    }
  };

  return (
    <div>
      <section className="green-gradient text-primary-foreground py-16">
        <div className="container text-center">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Apply for Hajj Package</h1>
          <p className="text-primary-foreground/70">Fill in your details to begin your sacred journey</p>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="container max-w-2xl">
          <form onSubmit={handleSubmit} className="bg-card border rounded-lg p-8 space-y-6">
            {renderFields()}

            {/* Package select - always present */}
            <div className="space-y-2">
              <Label htmlFor="package">Select Package *</Label>
              <Select value={selectedPackage} onValueChange={setSelectedPackage}>
                <SelectTrigger><SelectValue placeholder="Choose a package" /></SelectTrigger>
                <SelectContent>
                  {packages.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name} - ${p.price.toLocaleString()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" variant="gold" size="lg" className="w-full">Submit Application</Button>
          </form>
        </div>
      </section>
    </div>
  );
}