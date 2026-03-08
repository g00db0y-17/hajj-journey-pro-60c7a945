import { Package, FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AdminDashboard() {
  const { packages, applications } = useApp();
  const pending = applications.filter(a => a.status === 'pending').length;
  const approved = applications.filter(a => a.status === 'approved').length;
  const rejected = applications.filter(a => a.status === 'rejected').length;

  const stats = [
    { label: 'Total Packages', value: packages.length, icon: Package, color: 'bg-primary/10 text-primary' },
    { label: 'Applications', value: applications.length, icon: FileText, color: 'bg-accent text-secondary' },
    { label: 'Pending', value: pending, icon: Clock, color: 'bg-yellow-500/10 text-yellow-600' },
    { label: 'Approved', value: approved, icon: CheckCircle, color: 'bg-green-500/10 text-green-600' },
  ];

  // Pie chart data
  const pieData = [
    { name: 'Pending', value: pending, color: '#eab308' },
    { name: 'Approved', value: approved, color: '#22c55e' },
    { name: 'Rejected', value: rejected, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // Bar chart: applications per package
  const barData = packages.map(pkg => ({
    name: pkg.name.length > 15 ? pkg.name.substring(0, 15) + '...' : pkg.name,
    applications: applications.filter(a => a.packageId === pkg.id).length,
  }));

  // Monthly trend (last 6 months)
  const monthlyData = (() => {
    const months: { name: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = d.toLocaleString('default', { month: 'short' });
      const count = applications.filter(a => {
        const ad = new Date(a.createdAt);
        return ad.getMonth() === d.getMonth() && ad.getFullYear() === d.getFullYear();
      }).length;
      months.push({ name: monthName, count });
    }
    return months;
  })();

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="bg-card border rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <div className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center`}>
                <s.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Status Pie Chart */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-semibold text-foreground mb-4">আবেদনের স্ট্যাটাস</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-sm text-center py-10">কোনো আবেদন নেই</p>
          )}
        </div>

        {/* Monthly Trend */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-semibold text-foreground mb-4">মাসিক আবেদন</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Package-wise applications */}
      {barData.length > 0 && (
        <div className="bg-card border rounded-lg p-6 mb-8">
          <h3 className="font-semibold text-foreground mb-4">প্যাকেজ অনুযায়ী আবেদন</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="applications" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Applications */}
      <div className="bg-card border rounded-lg p-6">
        <h2 className="font-display text-lg font-semibold text-foreground mb-4">সাম্প্রতিক আবেদন</h2>
        {applications.length === 0 ? (
          <p className="text-muted-foreground text-sm">কোনো আবেদন নেই।</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">নাম</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">প্যাকেজ</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">স্ট্যাটাস</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">তারিখ</th>
                </tr>
              </thead>
              <tbody>
                {applications.slice(0, 10).map(app => {
                  const pkg = packages.find(p => p.id === app.packageId);
                  const name = app.data['fullName'] || app.data[Object.keys(app.data)[0]] || 'Unknown';
                  return (
                    <tr key={app.id} className="border-b last:border-0">
                      <td className="py-3 px-2 text-foreground">{name}</td>
                      <td className="py-3 px-2 text-muted-foreground">{pkg?.name || 'Unknown'}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          app.status === 'approved' ? 'bg-green-500/10 text-green-600' :
                          app.status === 'rejected' ? 'bg-destructive/10 text-destructive' :
                          'bg-yellow-500/10 text-yellow-600'
                        }`}>{app.status}</span>
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">{new Date(app.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
