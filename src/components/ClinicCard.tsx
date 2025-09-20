import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Mail, Globe, Clock, Users, Building2 } from 'lucide-react';
import { BookAppointmentForm } from './BookAppointmentForm';

interface Clinic {
  id: string;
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
}

interface ClinicCardProps {
  clinic: Clinic;
}

export function ClinicCard({ clinic }: ClinicCardProps) {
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
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-white/90 text-primary">
            {clinic.grad}
          </Badge>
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
                  <span>{hours || 'Zatvoreno'}</span>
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
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1">
                Više informacija
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{clinic.naziv}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {clinic.opis && (
                  <div>
                    <h4 className="font-medium mb-2">O klinici</h4>
                    <p className="text-muted-foreground">{clinic.opis}</p>
                  </div>
                )}
                
                {clinic.doktori && clinic.doktori.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Naši doktori</h4>
                    <div className="grid gap-2">
                      {clinic.doktori.map(doctor => (
                        <div key={doctor.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div>
                            <p className="font-medium">Dr. {doctor.ime} {doctor.prezime}</p>
                            <p className="text-sm text-muted-foreground">{doctor.specijalnost}</p>
                          </div>
                          <Button size="sm" variant="outline">
                            Rezerviši
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {clinic.slike && clinic.slike.length > 1 && (
                  <div>
                    <h4 className="font-medium mb-2">Galerija</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {clinic.slike.slice(1).map((slika, index) => (
                        <img 
                          key={index}
                          src={slika} 
                          alt={`${clinic.naziv} ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Button variant="medical" className="flex-1" disabled>
            Rezerviši termin (uskoro)
          </Button>
        </div>
      </div>
    </Card>
  );
}