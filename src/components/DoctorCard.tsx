import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Clock, Star, Phone, Calendar, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { BookAppointmentForm } from "./BookAppointmentForm";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  location: string;
  nextAvailable: string;
  phone: string;
  image: string;
  acceptsOnline: boolean;
  slug?: string;
}

interface DoctorCardProps {
  doctor: Doctor;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const { user } = useAuth();
  const [showBooking, setShowBooking] = useState(false);
  return (
    <Card className="p-6 shadow-medium hover:shadow-strong transition-all duration-300 bg-gradient-card">
      <div className="flex gap-4">
        {doctor.image ? (
          <img 
            src={doctor.image} 
            alt={doctor.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-primary"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center text-primary font-semibold text-lg border-2 border-primary">
            {doctor.name.split(' ').map(n => n[0]).join('')}
          </div>
        )}
        
        <div className="flex-1">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-semibold text-lg text-foreground">{doctor.name}</h3>
              <p className="text-muted-foreground">{doctor.specialty}</p>
            </div>
            <Badge variant="secondary" className="bg-accent-light text-accent">
              {doctor.acceptsOnline ? "Online rezervacija" : "Samo telefon"}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
            {doctor.reviewCount > 0 ? (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-medical-warning text-medical-warning" />
                <span>{doctor.rating}</span>
                <span>({doctor.reviewCount} ocjena)</span>
              </div>
            ) : (
              <span className="text-xs">Nema recenzija</span>
            )}
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{doctor.location}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{doctor.nextAvailable}</span>
            </div>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Link to={`/doktor/${doctor.slug}`}>
              <Button variant="outline" size="sm" className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                Profil
              </Button>
            </Link>
            {doctor.acceptsOnline && (
              <>
                {user ? (
                  <Dialog open={showBooking} onOpenChange={setShowBooking}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="medical" 
                        size="sm" 
                        className="flex items-center gap-1"
                      >
                        <Calendar className="w-4 h-4" />
                        Zakaži termin
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Zakažite termin kod {doctor.name}</DialogTitle>
                      </DialogHeader>
                      <BookAppointmentForm 
                        doctorId={doctor.id} 
                        doctorName={doctor.name}
                        onSuccess={() => setShowBooking(false)}
                      />
                    </DialogContent>
                  </Dialog>
                ) : (
                  <Button 
                    variant="medical" 
                    size="sm" 
                    className="flex items-center gap-1"
                    onClick={() => window.location.href = '/auth'}
                  >
                    <Calendar className="w-4 h-4" />
                    Zakaži termin
                  </Button>
                )}
              </>
            )}
            <Button 
              variant="medical-outline" 
              size="sm" 
              className="flex items-center gap-1"
              onClick={() => window.open(`tel:${doctor.phone}`)}
            >
              <Phone className="w-4 h-4" />
              Pozovi
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}