import { useState } from 'react';
import { Search, Download, MessageCircle, StickyNote, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

export default function AdminApplications() {
  const { applications, packages, formFields, settings, updateApplicationStatus, updateApplicationNotes } = useApp();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');

  const handleStatusChange = async (id: string, status: 'pending' | 'approved' | 'rejected', app: any) => {
    await updateApplicationStatus(id, status);
    toast({ title: `আবেদন ${status === 'approved' ? 'অনুমোদিত' : status === 'rejected' ? 'প্রত্যাখ্যাত' : 'পেন্ডিং'} হয়েছে` });

    // WhatsApp notification
    const phone = app.data?.phone;
    if (phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const pkg = packages.find(p => p.id === app.packageId);
      const statusEmoji = status === 'approved' ? '✅' : status === 'rejected' ? '❌' : '⏳';
      const statusBn = status === 'approved' ? 'অনুমোদিত' : status === 'rejected' ? 'প্রত্যাখ্যাত' : 'পেন্ডিং';
      const message = [
        `🕋 *${settings.agencyName}*`,
        ``,
        `━━━━━━━━━━━━━━━━━━`,
        `প্রিয় *${app.data?.fullName || 'আবেদনকারী'}*,`,
        ``,
        `আপনার হজ্জ আবেদনের স্ট্যাটাস আপডেট হয়েছে:`,
        ``,
        `📋 *ট্র্যাকিং আইডি:* ${app.trackingId}`,
        `📦 *প্যাকেজ:* ${pkg?.name || 'N/A'}`,
        `💰 *মূল্য:* $${pkg?.price?.toLocaleString() || 'N/A'}`,
        `━━━━━━━━━━━━━━━━━━`,
        ``,
        `${statusEmoji} *স্ট্যাটাস:* ${statusBn}`,
        ``,
        status === 'approved'
          ? `🎉 *মোবারকবাদ!* আপনার হজ্জ আবেদন অনুমোদিত হয়েছে। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করবো।`
          : status === 'rejected'
          ? `দুঃখিত, এই মুহূর্তে আপনার আবেদন গ্রহণ করা সম্ভব হয়নি। বিস্তারিত জানতে যোগাযোগ করুন।`
          : `আপনার আবেদন পর্যালোচনাধীন আছে। অনুগ্রহ করে অপেক্ষা করুন।`,
        ``,
        `━━━━━━━━━━━━━━━━━━`,
        `📞 যোগাযোগ: ${settings.phone}`,
        `📧 ইমেইল: ${settings.email}`,
        ``,
        `জাযাকাল্লাহু খাইরান 🤲`,
        `— *${settings.agencyName}*`,
      ].join('\n');
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const handleSaveNotes = async (id: string) => {
    await updateApplicationNotes(id, notesText);
    setEditingNotes(null);
    toast({ title: 'নোট সেভ হয়েছে' });
  };

  const exportPDF = (app: any) => {
    const pkg = packages.find(p => p.id === app.packageId);
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text(settings.agencyName, 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text('Application Details', 105, 30, { align: 'center' });
    doc.line(20, 35, 190, 35);

    let y = 45;
    doc.setFontSize(10);
    doc.text(`Tracking ID: ${app.trackingId}`, 20, y); y += 8;
    doc.text(`Status: ${app.status.toUpperCase()}`, 20, y); y += 8;
    doc.text(`Package: ${pkg?.name || 'Unknown'}`, 20, y); y += 8;
    doc.text(`Date: ${new Date(app.createdAt).toLocaleDateString()}`, 20, y); y += 12;

    doc.line(20, y, 190, y); y += 8;
    doc.setFontSize(11);
    doc.text('Applicant Information', 20, y); y += 8;
    doc.setFontSize(10);

    Object.entries(app.data).filter(([key]) => key !== 'selectedPackage').forEach(([key, value]) => {
      if (value && !(value as string).startsWith('data:')) {
        const label = getFieldLabel(key);
        doc.text(`${label}: ${value}`, 20, y);
        y += 7;
        if (y > 270) { doc.addPage(); y = 20; }
      }
    });

    if (app.adminNotes) {
      y += 5;
      doc.line(20, y, 190, y); y += 8;
      doc.text('Admin Notes:', 20, y); y += 7;
      doc.text(app.adminNotes, 20, y);
    }

    doc.save(`${app.trackingId}.pdf`);
  };

  const getFieldLabel = (fieldId: string) => {
    const field = formFields.find(f => f.id === fieldId);
    return field?.label || fieldId;
  };

  const filtered = applications.filter(app => {
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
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
        <h2 className="font-display text-xl font-semibold text-foreground">আবেদনসমূহ ({filtered.length})</h2>
        <div className="flex gap-2 items-center flex-wrap">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <Filter className="h-4 w-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব</SelectItem>
              <SelectItem value="pending">পেন্ডিং</SelectItem>
              <SelectItem value="approved">অনুমোদিত</SelectItem>
              <SelectItem value="rejected">প্রত্যাখ্যাত</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ID, নাম বা ফোন দিয়ে খুঁজুন..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-card border rounded-lg p-10 text-center">
          <p className="text-muted-foreground">
            {search || statusFilter !== 'all' ? 'কোনো আবেদন পাওয়া যায়নি।' : 'এখনো কোনো আবেদন আসেনি।'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(app => {
            const pkg = packages.find(p => p.id === app.packageId);
            return (
              <div key={app.id} className="bg-card border rounded-lg p-5">
                <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                  <span className="text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground">{app.trackingId}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => exportPDF(app)}>
                      <Download className="h-4 w-4 mr-1" /> PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => {
                      setEditingNotes(editingNotes === app.id ? null : app.id);
                      setNotesText(app.adminNotes || '');
                    }}>
                      <StickyNote className="h-4 w-4 mr-1" /> নোট
                    </Button>
                  </div>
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
                    <p className="text-xs text-muted-foreground">প্যাকেজ</p>
                    <p className="text-sm font-medium text-foreground">{pkg?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">তারিখ</p>
                    <p className="text-sm text-foreground">{new Date(app.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Admin Notes */}
                {editingNotes === app.id && (
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-2">অ্যাডমিন নোট</p>
                    <Textarea
                      value={notesText}
                      onChange={e => setNotesText(e.target.value)}
                      placeholder="এই আবেদন সম্পর্কে নোট লিখুন..."
                      rows={3}
                    />
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" onClick={() => handleSaveNotes(app.id)}>সেভ করুন</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingNotes(null)}>বাতিল</Button>
                    </div>
                  </div>
                )}

                {app.adminNotes && editingNotes !== app.id && (
                  <div className="mb-4 p-3 bg-muted/30 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">📝 নোট</p>
                    <p className="text-sm text-foreground">{app.adminNotes}</p>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-3 border-t">
                  <Select value={app.status} onValueChange={(v) => handleStatusChange(app.id, v as any, app)}>
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">পেন্ডিং</SelectItem>
                      <SelectItem value="approved">অনুমোদিত</SelectItem>
                      <SelectItem value="rejected">প্রত্যাখ্যাত</SelectItem>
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
