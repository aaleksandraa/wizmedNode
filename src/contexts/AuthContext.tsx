import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

type RegistrationType = 'patient' | 'doctor' | 'clinic';

interface RegistrationData {
  telefon?: string;
  grad?: string;
  lokacija?: string;
  adresa?: string;
  specijalnost?: string;
  opis?: string;
  naziv?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, ime: string, prezime: string, type?: RegistrationType, data?: RegistrationData) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Get initial session first
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getInitialSession();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state change:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (
    email: string, 
    password: string, 
    ime: string, 
    prezime: string,
    type: RegistrationType = 'patient',
    data?: RegistrationData
  ) => {
    const redirectUrl = `${window.location.origin}/`;
    
    // For patient registration, use normal signup
    if (type === 'patient') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            ime,
            prezime
          }
        }
      });

      if (error) {
        toast({
          title: "Greška pri registraciji",
          description: error.message,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Registracija uspješna",
          description: "Molimo provjerite email za potvrdu računa."
        });
      }

      return { error };
    }

    // For doctor registration
    if (type === 'doctor') {
      const { error, data: functionData } = await supabase.functions.invoke('create-doctor-account', {
        body: {
          email,
          password,
          ime,
          prezime,
          telefon: data?.telefon || '',
          grad: data?.grad || '',
          lokacija: data?.lokacija || '',
          specijalnost: data?.specijalnost || '',
          opis: data?.opis || ''
        }
      });

      if (error) {
        toast({
          title: "Greška pri registraciji",
          description: error.message,
          variant: "destructive"
        });
        return { error };
      }

      // Automatically sign in after successful registration
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        toast({
          title: "Registracija uspješna",
          description: "Molimo prijavite se sa vašim kredencijalima."
        });
        return { error: signInError };
      }

      toast({
        title: "Dobrodošli!",
        description: "Uspješno ste registrovani i prijavljeni."
      });
      return { error: null };
    }

    // For clinic registration
    if (type === 'clinic') {
      const { error, data: functionData } = await supabase.functions.invoke('create-clinic-account', {
        body: {
          email,
          password,
          naziv: data?.naziv || '',
          telefon: data?.telefon || '',
          grad: data?.grad || '',
          adresa: data?.adresa || '',
          opis: data?.opis || ''
        }
      });

      if (error) {
        toast({
          title: "Greška pri registraciji",
          description: error.message,
          variant: "destructive"
        });
        return { error };
      }

      // Automatically sign in after successful registration
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        toast({
          title: "Registracija uspješna",
          description: "Molimo prijavite se sa vašim kredencijalima."
        });
        return { error: signInError };
      }

      toast({
        title: "Dobrodošli!",
        description: "Uspješno ste registrovani i prijavljeni."
      });
      return { error: null };
    }

    return { error: new Error('Invalid registration type') };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      toast({
        title: "Greška pri prijavi",
        description: error.message,
        variant: "destructive"
      });
    }

    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Greška pri odjavi",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}