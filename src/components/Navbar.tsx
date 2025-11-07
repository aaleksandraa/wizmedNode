import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Heart, User, LogOut, Calendar, Menu, X } from 'lucide-react';

export function Navbar() {
  const { user, signOut } = useAuth();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (user && !userRole) {
      fetchUserRole();
    }
  }, [user, userRole]);

  const fetchUserRole = async () => {
    if (!user) return;
    try {
      // Try profiles first
      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      if (prof?.role) {
        setUserRole(prof.role);
        return;
      }

      // Fallbacks by email (UI convenience only; RLS still enforced server-side)
      if (user.email) {
        const [{ data: doc }, { data: clinic }] = await Promise.all([
          supabase.from('doktori').select('id').eq('email', user.email).maybeSingle(),
          supabase.from('klinike').select('id').eq('email', user.email).maybeSingle()
        ]);
        if (doc) {
          setUserRole('doctor');
          return;
        }
        if (clinic) {
          setUserRole('clinic');
          return;
        }
      }

      setUserRole(null);
    } catch (error) {
      console.error('Error in fetchUserRole:', error);
    }
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 border-b border-border shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">MediBIH</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              to="/" 
              className="text-foreground hover:text-primary transition-colors font-medium"
            >
              Početna
            </Link>
            <Link 
              to="/klinike" 
              className="text-foreground hover:text-primary transition-colors font-medium"
            >
              Klinike
            </Link>
            <Link 
              to="/specijalnosti" 
              className="text-foreground hover:text-primary transition-colors font-medium"
            >
              Specijalnosti
            </Link>
            <Link 
              to="/gradovi" 
              className="text-foreground hover:text-primary transition-colors font-medium"
            >
              Gradovi
            </Link>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {user.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {userRole === 'patient' && (
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4" />
                        <span>Moji termini</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {userRole === 'doctor' && (
                    <DropdownMenuItem asChild>
                      <Link to="/doctor-dashboard" className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {userRole === 'admin' && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard" className="flex items-center">
                          <Calendar className="mr-2 h-4 w-4" />
                          <span>Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/admin" className="flex items-center">
                          <User className="mr-2 h-4 w-4" />
                          <span>Admin panel</span>
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Odjavi se</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth">
                <Button variant="medical">Prijavi se</Button>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              to="/"
              className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Početna
            </Link>
            <Link
              to="/klinike"
              className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Klinike
            </Link>
            <Link
              to="/specijalnosti"
              className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Specijalnosti
            </Link>
            <Link
              to="/gradovi"
              className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Gradovi
            </Link>
            
            {user ? (
              <div className="border-t border-border mt-3 pt-3">
                {userRole === 'patient' && (
                  <Link
                    to="/dashboard"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Moji termini
                  </Link>
                )}
                {userRole === 'doctor' && (
                  <Link
                    to="/doctor-dashboard"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                )}
                {userRole === 'admin' && (
                  <>
                    <Link
                      to="/dashboard"
                      className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/admin"
                      className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin panel
                    </Link>
                  </>
                )}
                <button
                  onClick={handleSignOut}
                  className="block w-full text-left px-3 py-2 text-foreground hover:text-primary transition-colors"
                >
                  Odjavi se
                </button>
              </div>
            ) : (
              <div className="border-t border-border mt-3 pt-3 px-3">
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="medical" className="w-full">
                    Prijavi se
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}