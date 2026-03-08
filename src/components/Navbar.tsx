import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Packages', path: '/packages' },
  { name: 'Track Application', path: '/track' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
  { name: 'Admin', path: '/admin/login' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { settings } = useApp();

  return (
    <>
      {/* Top Bar */}
      <div className="green-gradient text-primary-foreground py-2 text-sm hidden md:block">
        <div className="container flex justify-between items-center">
          <div className="flex gap-6">
            <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {settings.phone}</span>
            <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {settings.email}</span>
          </div>
          <span className="text-secondary font-medium">بسم الله الرحمن الرحيم</span>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="bg-background/95 backdrop-blur-md sticky top-0 z-50 border-b">
        <div className="container flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt={settings.agencyName} className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full green-gradient flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-lg">ح</span>
              </div>
            )}
            <span className="font-display font-bold text-xl text-foreground">{settings.agencyName}</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  location.pathname === link.path
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {link.name}
              </Link>
            ))}
            <Link to="/packages">
              <Button variant="gold" size="sm" className="ml-2">Apply Now</Button>
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden border-t bg-background pb-4">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "block px-6 py-3 text-sm font-medium transition-colors",
                  location.pathname === link.path
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                {link.name}
              </Link>
            ))}
            <div className="px-6 pt-2">
              <Link to="/packages" onClick={() => setIsOpen(false)}>
                <Button variant="gold" className="w-full">Apply Now</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
