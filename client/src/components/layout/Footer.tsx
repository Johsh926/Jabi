import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                <span className="font-display text-xl font-bold text-primary-foreground">J</span>
              </div>
              <span className="font-display text-2xl font-bold text-primary">Jollibee</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Bringing joy to every meal since 1978. Experience the taste of happiness with our famous Chickenjoy and more!
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-display text-lg font-semibold">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              <Link to="/menu" className="text-sm text-muted-foreground hover:text-primary">
                Menu
              </Link>
              <Link to="/locations" className="text-sm text-muted-foreground hover:text-primary">
                Store Locations
              </Link>
              <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-primary">
                My Account
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-display text-lg font-semibold">Contact Us</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>8-7000 (Hotline)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>feedback@jollibee.com</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>Jollibee Plaza, Emerald Ave, Pasig</span>
              </div>
            </div>
          </div>

          {/* Hours */}
          <div className="space-y-4">
            <h4 className="font-display text-lg font-semibold">Opening Hours</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>Monday - Friday: 7AM - 10PM</p>
              <p>Saturday - Sunday: 7AM - 11PM</p>
              <p className="text-primary">Some stores open 24 hours!</p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>© 2024 Jollibee Clone - School Project. Not affiliated with Jollibee Foods Corporation.</p>
        </div>
      </div>
    </footer>
  );
}
