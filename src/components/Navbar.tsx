import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, LayoutDashboard, Stethoscope, Building2, Shield } from 'lucide-react';

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/dashboard';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'doctor') return '/doctor-dashboard';
    if (user.role === 'clinic') return '/clinic-dashboard';
    return '/dashboard';
  };

  const getDashboardIcon = () => {
    if (!user) return <LayoutDashboard className="w-4 h-4 mr-2" />;
    if (user.role === 'admin') return <Shield className="w-4 h-4 mr-2" />;
    if (user.role === 'doctor') return <Stethoscope className="w-4 h-4 mr-2" />;
    if (user.role === 'clinic') return <Building2 className="w-4 h-4 mr-2" />;
    return <LayoutDashboard className="w-4 h-4 mr-2" />;
  };

  const getDashboardLabel = () => {
    if (!user) return 'Dashboard';
    if (user.role === 'admin') return 'Admin Panel';
    if (user.role === 'doctor') return 'Doktor Dashboard';
    if (user.role === 'clinic') return 'Klinika Dashboard';
    return 'Moj Dashboard';
  };

  return (
    <nav className="border-b bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-primary">MediBIH</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/gradovi" className="text-sm font-medium hover:text-primary transition-colors">
              Gradovi
            </Link>
            <Link to="/specijalnosti" className="text-sm font-medium hover:text-primary transition-colors">
              Specijalnosti
            </Link>
            <Link to="/klinike" className="text-sm font-medium hover:text-primary transition-colors">
              Klinike
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{user.name || user.email}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="font-medium">{user.name || 'Korisnik'}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                      {user.role && (
                        <span className="text-xs text-primary font-medium mt-1 capitalize">
                          {user.role === 'admin' ? 'Administrator' : 
                           user.role === 'doctor' ? 'Doktor' :
                           user.role === 'clinic' ? 'Klinika' : 'Pacijent'}
                        </span>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(getDashboardLink())}>
                    {getDashboardIcon()}
                    {getDashboardLabel()}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Odjavi se
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => navigate('/auth')} variant="medical">
                Prijavi se
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
