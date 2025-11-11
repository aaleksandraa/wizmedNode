import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { specialtiesAPI } from '@/services/api';
import { Heart } from 'lucide-react';

type RegistrationType = 'patient' | 'doctor' | 'clinic';

export default function Auth() {
  const { user, signIn, signUp, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [registrationType, setRegistrationType] = useState<RegistrationType>('patient');
  const [specialties, setSpecialties] = useState<Array<{ id: string; naziv: string }>>([]);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    ime: '',
    prezime: '',
    telefon: '',
    grad: '',
    lokacija: '',
    adresa: '',
    specijalnost: '',
    opis: '',
    naziv: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        const response = await specialtiesAPI.getAll();
        if (response.data) {
          setSpecialties(response.data);
        }
      } catch (error) {
        console.error('Error fetching specialties:', error);
      }
    };

    if (!isLogin && registrationType === 'doctor') {
      fetchSpecialties();
    }
  }, [isLogin, registrationType]);

  // Redirect if already authenticated
  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isLogin) {
        await signIn(formData.email, formData.password);
      } else {
        await signUp(formData.email, formData.password, formData.ime, formData.prezime, registrationType, {
          telefon: formData.telefon,
          grad: formData.grad,
          lokacija: formData.lokacija,
          adresa: formData.adresa,
          specijalnost: formData.specijalnost,
          opis: formData.opis,
          naziv: formData.naziv
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-primary">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-card shadow-strong">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Heart className="h-8 w-8 text-primary mr-2" />
            <h1 className="text-2xl font-bold text-foreground">MediBIH</h1>
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            {isLogin ? 'Prijava' : 'Registracija'}
          </h2>
          <p className="text-muted-foreground">
            {isLogin ? 'Prijavite se na svoj račun' : 'Kreirajte novi račun'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="ime" className="block text-sm font-medium mb-2 text-foreground">
                  Ime
                </label>
                <Input
                  id="ime"
                  name="ime"
                  type="text"
                  required
                  value={formData.ime}
                  onChange={handleInputChange}
                  placeholder="Vaše ime"
                />
              </div>
              <div>
                <label htmlFor="prezime" className="block text-sm font-medium mb-2 text-foreground">
                  Prezime
                </label>
                <Input
                  id="prezime"
                  name="prezime"
                  type="text"
                  required
                  value={formData.prezime}
                  onChange={handleInputChange}
                  placeholder="Vaše prezime"
                />
              </div>
            </div>
          )}
          
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2 text-foreground">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              placeholder="vasa@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-2 text-foreground">
              Lozinka
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            variant="medical"
            disabled={submitting}
          >
            {submitting ? 'Učitavam...' : (isLogin ? 'Prijavi se' : 'Registruj se')}
          </Button>
        </form>

        <Separator className="my-6" />

        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {isLogin ? 'Nemate račun?' : 'Već imate račun?'}
          </p>
          <Button
            variant="ghost"
            onClick={() => setIsLogin(!isLogin)}
            className="mt-2 text-primary hover:text-primary-dark"
          >
            {isLogin ? 'Registruj se' : 'Prijavi se'}
          </Button>
        </div>
      </Card>
    </div>
  );
}