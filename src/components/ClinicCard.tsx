import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Mail, Globe, Clock, Users, Building2 } from 'lucide-react';
import { BookAppointmentForm } from './BookAppointmentForm';

interface Clinic {
  id: number;
  naziv: string;
  opis?: string;
  adresa: string;
  grad: string;
  telefon: string;
  email?: string;
  website?: string;
  slike: string[];
  radno_vrijeme: any;
  doktori?: any[];
  slug?: string;
  distance?: number;
}

interface ClinicCardProps {
  clinic: Clinic;
}

export function ClinicCard({ clinic }: ClinicCardProps) {
  const navigate = useNavigate();
  const [showBooking, setShowBooking] = useState(false);

  return (
    <Card className="overflow-hidden hover:shadow-strong transition-shadow duration-300">
      {/* Clinic Image */}
      <div className="h-48 bg-gradient-to-r from-primary/20 to-accent/20 relative">
        {clinic.slike && clinic.slike.length > 0 ? (
          <img 
            src={clinic.slike[0]} 
            alt={clinic.naziv}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Building2 className="h-16 w-16 text-primary/40" />
          </div>
        )}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Badge variant="secondary" className="bg-white/90 text-primary">
            {clinic.grad}
          </Badge>
          {clinic.distance && (
            <Badge variant="default" className="bg-primary/90 text-white">
              {clinic.distance.toFixed(1)} km
            </Badge>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Clinic Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-foreground mb-2">{clinic.naziv}</h3>
          {clinic.opis && (
            <p className="text-muted-foreground text-sm line-clamp-2">{clinic.opis}</p>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-primary" />
            <span>{clinic.adresa}, {clinic.grad}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4 text-primary" />
            <span>{clinic.telefon}</span>
          </div>
          
          {clinic.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-primary" />
              <span>{clinic.email}</span>
            </div>
          )}
          
          {clinic.website && (
            <div className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-primary" />
              <a href={clinic.website} target="_blank" rel="noopener noreferrer" 
                 className="text-primary hover:underline">
                Posetite sajt
              </a>
            </div>
          )}
        </div>

        {/* Working Hours */}
        {clinic.radno_vrijeme && Object.keys(clinic.radno_vrijeme).length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>Radno vrijeme</span>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              {Object.entries(clinic.radno_vrijeme).map(([day, hours]: [string, any]) => (
                <div key={day} className="flex justify-between">
                  <span className="capitalize">{day}:</span>
                  <span>
                    {hours && typeof hours === 'object' && !hours.closed ? 
                      `${hours.open} - ${hours.close}` : 
                      'Zatvoreno'
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Doctors Count */}
        {clinic.doktori && clinic.doktori.length > 0 && (
          <div className="flex items-center gap-2 text-sm mb-4">
            <Users className="h-4 w-4 text-primary" />
            <span>{clinic.doktori.length} {clinic.doktori.length === 1 ? 'doktor' : 'doktora'}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => navigate(`/klinika/${clinic.slug || clinic.id}`)}>
            Više informacija
          </Button>

          <Button variant="medical" className="flex-1" onClick={() => navigate(`/klinika/${clinic.slug || clinic.id}`)}>
            Rezerviši termin
          </Button>
        </div>
      </div>
    </Card>
  );
}