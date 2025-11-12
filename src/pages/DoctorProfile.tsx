import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { doctorsAPI, reviewsAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Phone, Star, Clock, Calendar, ArrowLeft, MessageSquare, Award } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { BookAppointmentForm } from '@/components/BookAppointmentForm';
import { GuestBookingDialog } from '@/components/GuestBookingDialog';
import { MapView } from '@/components/MapView';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Helmet } from 'react-helmet-async';
import { reviewsAPI as newReviewsAPI, Recenzija } from '@/services/reviewsAPI';
import { ReviewCard } from '@/components/ReviewCard';

interface Doctor {
  id: number;
  ime: string;
  prezime: string;
  specijalnost: string;
  telefon: string;
  email?: string;
  grad: string;
  lokacija: string;
  latitude?: number;
  longitude?: number;
  google_maps_link?: string;
  prihvata_online?: boolean;
  ocjena?: number;
  broj_ocjena?: number;
  opis?: string;
  slika_profila?: string;
  radno_vrijeme?: any;
}


export default function DoctorProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [recenzije, setRecenzije] = useState<Recenzija[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [showGuestBooking, setShowGuestBooking] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [bookedSlots, setBookedSlots] = useState<any[]>([]);

  useEffect(() => {
    if (slug) {
      fetchDoctor();
    }
  }, [slug]);

  useEffect(() => {
    if (doctor) {
      fetchRecenzije();
      fetchServices();
      fetchBookedSlots();
    }
  }, [doctor]);

  const fetchServices = async () => {
    if (!doctor?.id) return;
    try {
      const response = await doctorsAPI.getServices(doctor.id);
      setServices(response.data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const fetchBookedSlots = async () => {
    if (!doctor?.id) return;
    try {
      const response = await doctorsAPI.getBookedSlots(doctor.id);
      setBookedSlots(response.data || []);
    } catch (error) {
      console.error('Error fetching booked slots:', error);
    }
  };

  const fetchDoctor = async () => {
    if (!slug) return;

    try {
      const response = await doctorsAPI.getBySlug(slug);
      setDoctor(response.data);
    } catch (error) {
      console.error('Error fetching doctor:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecenzije = async () => {
    if (!doctor?.id) return;

    try {
      const response = await newReviewsAPI.getByDoktor(doctor.id);
      setRecenzije(response.data || []);
      
      // Refresh doctor data to get updated ratings
      const doctorResponse = await doctorsAPI.getBySlug(slug!);
      setDoctor(doctorResponse.data);
    } catch (error) {
      console.error('Error fetching recenzije:', error);
    }
  };

  const formatWorkingHours = (radnoVrijeme: any) => {
    if (!radnoVrijeme) return "Radne sate molimo provjeriti telefonom";
    
    // Handle different formats of working hours data
    if (typeof radnoVrijeme === 'string') {
      return radnoVrijeme;
    }
    
    return "Pon-Pet: 08:00-16:00"; // Default fallback
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-64 mb-8"></div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <div className="h-64 bg-muted rounded mb-6"></div>
                <div className="h-48 bg-muted rounded"></div>
              </div>
              <div className="h-96 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Doktor nije pronađen</h2>
            <p className="text-muted-foreground mb-6">
              Doktor koji tražite ne postoji ili je uklonjen.
            </p>
            <Link to="/">
              <Button variant="medical">Nazad na početnu</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "name": `Dr. ${doctor.ime} ${doctor.prezime}`,
    "medicalSpecialty": doctor.specijalnost,
    "telephone": doctor.telefon,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": doctor.lokacija,
      "addressLocality": doctor.grad,
      "addressCountry": "BA"
    },
    "aggregateRating": doctor.ocjena && doctor.broj_ocjena ? {
      "@type": "AggregateRating",
      "ratingValue": doctor.ocjena,
      "reviewCount": doctor.broj_ocjena,
      "bestRating": "5",
      "worstRating": "1"
    } : undefined,
    "url": window.location.href,
    "description": doctor.opis || `${doctor.specijalnost} u ${doctor.grad}u`
  };

  return (
    <>
      <Helmet>
        <title>Dr. {doctor.ime} {doctor.prezime} - {doctor.specijalnost} {doctor.grad} | MediBIH</title>
        <meta name="description" content={`Dr. ${doctor.ime} ${doctor.prezime}, ${doctor.specijalnost} u ${doctor.grad}u. ${doctor.opis || 'Iskusan stručnjak sa dugogodišnjim iskustvom.'} Zakažite termin online.`} />
        <meta name="keywords" content={`${doctor.specijalnost} ${doctor.grad}, doktor ${doctor.grad}, ${doctor.specijalnost.toLowerCase()}, zdravstvo ${doctor.grad}, ${doctor.ime} ${doctor.prezime}`} />
        <meta property="og:title" content={`Dr. ${doctor.ime} ${doctor.prezime} - ${doctor.specijalnost}`} />
        <meta property="og:description" content={doctor.opis || `${doctor.specijalnost} u ${doctor.grad}u`} />
        <meta property="og:type" content="profile" />
        <link rel="canonical" href={window.location.href} />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={[
          { label: 'Doktori', href: '/' },
          { label: doctor.specijalnost, href: `/doktori/specijalnost/${doctor.specijalnost.toLowerCase().replace(/\s+/g, '-')}` },
          { label: `Dr. ${doctor.ime} ${doctor.prezime}` }
        ]} />

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            {/* Doctor Info Card */}
            <Card className="mb-8 shadow-medium">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-6">
                    {doctor.slika_profila ? (
                      <img 
                        src={doctor.slika_profila} 
                        alt={`Dr. ${doctor.ime} ${doctor.prezime}`}
                        className="w-24 h-24 rounded-full object-cover border-4 border-primary shadow-lg"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-primary-light flex items-center justify-center text-primary font-bold text-2xl border-4 border-primary shadow-lg">
                        {doctor.ime[0]}{doctor.prezime[0]}
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-2xl">
                        Dr. {doctor.ime} {doctor.prezime}
                      </CardTitle>
                      <p className="text-lg text-muted-foreground mb-2">{doctor.specijalnost}</p>
                      <div className="flex items-center gap-4">
                        {recenzije.length > 0 ? (
                          <div className="flex items-center gap-1">
                            <Star className="w-5 h-5 fill-medical-warning text-medical-warning" />
                            <span className="font-semibold">
                              {(recenzije.reduce((sum, r) => sum + r.ocjena, 0) / recenzije.length).toFixed(1)}
                            </span>
                            <span className="text-muted-foreground">
                              ({recenzije.length} {recenzije.length === 1 ? 'ocjena' : 'ocjena'})
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Nema recenzija
                          </span>
                        )}
                        <Badge variant={doctor.prihvata_online ? "default" : "outline"}>
                          {doctor.prihvata_online ? "Online rezervacije" : "Samo telefon"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Kontakt informacije</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-primary" />
                        <span>{doctor.telefon}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-primary" />
                        <span>{doctor.lokacija}, {doctor.grad}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-primary" />
                        <span>{formatWorkingHours(doctor.radno_vrijeme)}</span>
                      </div>
                      {doctor.google_maps_link && (
                        <div className="flex items-center gap-3">
                          <a 
                            href={doctor.google_maps_link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-primary hover:underline"
                          >
                            <MapPin className="w-5 h-5" />
                            Otvori navigaciju
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">O doktoru</h3>
                    <p className="text-muted-foreground">
                      {doctor.opis || `Dr. ${doctor.ime} ${doctor.prezime} je iskusan ${doctor.specijalnost.toLowerCase()} sa dugogodišnjim iskustvom u pružanju kvalitetne zdravstvene njege.`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reviews Section */}
            <Card className="shadow-medium">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Recenzije pacijenata
                  </CardTitle>
                  {user && (
                    <Dialog open={showReviewForm} onOpenChange={setShowReviewForm}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Award className="w-4 h-4 mr-2" />
                          Ostavi recenziju
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Ostavi recenziju za Dr. {doctor.ime} {doctor.prezime}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmitReview} className="space-y-4">
                          <div>
                            <Label>Ocjena</Label>
                            <Select
                              value={newReview.ocjena.toString()}
                              onValueChange={(value) => setNewReview(prev => ({...prev, ocjena: parseInt(value)}))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="5">⭐⭐⭐⭐⭐ Odličan</SelectItem>
                                <SelectItem value="4">⭐⭐⭐⭐ Vrlo dobar</SelectItem>
                                <SelectItem value="3">⭐⭐⭐ Dobar</SelectItem>
                                <SelectItem value="2">⭐⭐ Prosječan</SelectItem>
                                <SelectItem value="1">⭐ Loš</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="komentar">Komentar (opcionalno)</Label>
                            <Textarea
                              id="komentar"
                              placeholder="Podijelite vaše iskustvo..."
                              value={newReview.komentar}
                              onChange={(e) => setNewReview(prev => ({...prev, komentar: e.target.value}))}
                              rows={4}
                              maxLength={500}
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              {newReview.komentar.length}/500 karaktera
                            </p>
                          </div>
                          <Button type="submit" variant="medical" className="w-full">
                            Pošalji recenziju
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Rating Summary */}
                {recenzije.length > 0 && (
                  <div className="mb-8 pb-6 border-b">
                    <div className="flex items-center gap-8">
                      <div className="text-center">
                        <div className="text-5xl font-bold mb-2">
                          {recenzije.length > 0 
                            ? (recenzije.reduce((sum, r) => sum + r.ocjena, 0) / recenzije.length).toFixed(1)
                            : '0.0'
                          }
                        </div>
                        <div className="flex items-center justify-center mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-5 h-5 ${
                                i < Math.round(recenzije.length > 0 
                                  ? recenzije.reduce((sum, r) => sum + r.ocjena, 0) / recenzije.length 
                                  : 0)
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {recenzije.length} {recenzije.length === 1 ? 'ocjena' : 'ocjena'}
                        </p>
                      </div>
                      
                      <div className="flex-1 space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => {
                          const count = recenzije.filter(r => r.ocjena === rating).length;
                          const percentage = recenzije.length > 0 ? (count / recenzije.length) * 100 : 0;
                          return (
                            <div key={rating} className="flex items-center gap-3">
                              <span className="text-sm w-12 text-muted-foreground">{rating} ⭐</span>
                              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-yellow-400 transition-all"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm w-12 text-right text-muted-foreground">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Reviews List */}
                {recenzije.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-semibold mb-2">Nema još recenzija</p>
                    <p className="text-muted-foreground mb-6">
                      Budite prvi koji će ocijeniti ovog doktora
                    </p>
                    {user && (
                      <Button variant="outline" onClick={() => setShowReviewForm(true)}>
                        <Award className="w-4 h-4 mr-2" />
                        Napišite recenziju
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {recenzije.map((review) => (
                      <div key={review.id} className="border-b border-border pb-6 last:border-b-0 last:pb-0">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center text-primary font-semibold flex-shrink-0">
                            {review.user?.ime?.[0] || 'A'}{review.user?.prezime?.[0] || 'K'}
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold mb-1">
                              {review.user?.ime} {review.user?.prezime}
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.ocjena
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {new Date(review.created_at).toLocaleDateString('sr-Latn-BA', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </span>
                            </div>
                            {review.komentar && (
                              <p className="text-muted-foreground leading-relaxed">
                                {review.komentar}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Booking Sidebar */}
          <div>
            <Card className="sticky top-8 shadow-medium">
              <CardHeader>
                <CardTitle>Zakažite termin</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {doctor.prihvata_online ? (
                  <>
                    {user ? (
                      <Dialog open={showBooking} onOpenChange={setShowBooking}>
                        <DialogTrigger asChild>
                          <Button variant="medical" className="w-full" size="lg">
                            <Calendar className="w-5 h-5 mr-2" />
                            Zakaži online
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>
                              Zakažite termin kod Dr. {doctor.ime} {doctor.prezime}
                            </DialogTitle>
                          </DialogHeader>
                          <BookAppointmentForm
                            doctorId={doctor.id}
                            doctorName={`${doctor.ime} ${doctor.prezime}`}
                            onSuccess={() => setShowBooking(false)}
                          />
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <Button 
                        variant="medical" 
                        className="w-full" 
                        size="lg"
                        onClick={() => setShowGuestBooking(true)}
                      >
                        <Calendar className="w-5 h-5 mr-2" />
                        Zakaži termin
                      </Button>
                    )}

                    {!user && (
                      <GuestBookingDialog
                        open={showGuestBooking}
                        onOpenChange={setShowGuestBooking}
                        doctorId={doctor.id}
                        doctorName={`${doctor.ime} ${doctor.prezime}`}
                        doctorData={doctor}
                        services={services}
                        bookedSlots={bookedSlots}
                      />
                    )}
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground mb-4">
                      Ovaj doktor ne prima online rezervacije
                    </p>
                  </div>
                )}
                
                <Button
                  variant="medical-outline"
                  className="w-full"
                  size="lg"
                  onClick={() => window.open(`tel:${doctor.telefon}`)}
                >
                  <Phone className="w-5 h-5 mr-2" />
                  Pozovite {doctor.telefon}
                </Button>

                <div className="pt-4 border-t border-border">
                  <h4 className="font-semibold mb-2">Radno vrijeme</h4>
                  <p className="text-sm text-muted-foreground">
                    {formatWorkingHours(doctor.radno_vrijeme)}
                  </p>
                </div>

                <div className="pt-4 border-t border-border">
                  <h4 className="font-semibold mb-2">Lokacija</h4>
                  <p className="text-sm text-muted-foreground">
                    {doctor.lokacija}
                    <br />
                    {doctor.grad}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Map Card */}
            <Card className="shadow-medium mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Lokacija na mapi
                </CardTitle>
              </CardHeader>
              <CardContent>
                {doctor.latitude && doctor.longitude ? (
                  <>
                    <MapView
                      latitude={doctor.latitude}
                      longitude={doctor.longitude}
                      markerLabel={`Dr. ${doctor.ime} ${doctor.prezime}`}
                      className="h-[300px]"
                    />
                    <div className="mt-4 space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {doctor.lokacija}, {doctor.grad}
                      </p>
                      {doctor.google_maps_link && (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => window.open(doctor.google_maps_link, '_blank')}
                        >
                          <MapPin className="w-4 h-4 mr-2" />
                          Vodi me do...
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="h-[300px] flex items-center justify-center bg-muted rounded-lg">
                    <p className="text-muted-foreground">Lokacija nije dostupna</p>
                  </div>
                )}
               </CardContent>
             </Card>
           </div>
         </div>

         {/* Recenzije sekcija */}
         <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Recenzije ({recenzije.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recenzije.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Još nema recenzija. Budite prvi koji će ocijeniti!
                </p>
              ) : (
                <div className="space-y-4">
                  {recenzije.map((recenzija) => (
                    <ReviewCard
                      key={recenzija.id}
                      recenzija={recenzija}
                      onUpdate={fetchRecenzije}
                      canRespond={user?.tip === 'doktor' && user.email === doctor.email}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
         </div>
       </div>
      </div>
     </>
   );
 }