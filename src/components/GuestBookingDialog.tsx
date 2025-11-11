import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TimeSlotPicker } from '@/components/TimeSlotPicker';
import { appointmentsAPI } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { Calendar, UserPlus, LogIn, ArrowLeft } from 'lucide-react';

interface GuestBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: number;
  doctorName: string;
  doctorData: any;
  services: any[];
  bookedSlots: any[];
}

export function GuestBookingDialog({
  open,
  onOpenChange,
  doctorId,
  doctorName,
  doctorData,
  services,
  bookedSlots
}: GuestBookingDialogProps) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'choice' | 'guest' | 'login'>('choice');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [otherService, setOtherService] = useState('');
  
  const [guestData, setGuestData] = useState({
    ime: '',
    prezime: '',
    telefon: '',
    email: '',
    napomene: ''
  });

  const handleGuestBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !selectedService) return;

    const razlog = selectedService === 'ostalo' ? otherService : 
                   services.find((s: any) => s.id.toString() === selectedService)?.naziv || '';
    
    if (!razlog || !guestData.ime || !guestData.prezime || !guestData.telefon) {
      toast({
        title: "Greška",
        description: "Molimo popunite sva obavezna polja.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const [hours, minutes] = selectedTime.split(':');
      const datumVrijeme = new Date(selectedDate);
      datumVrijeme.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const selectedServiceData = services.find((s: any) => s.id.toString() === selectedService);
      const trajanje = selectedServiceData?.trajanje_minuti || doctorData?.slot_trajanje_minuti || 30;
      const cijena = selectedServiceData?.cijena || null;
      
      await appointmentsAPI.createGuest({
        doktor_id: doctorId,
        datum_vrijeme: datumVrijeme.toISOString(),
        razlog: razlog,
        napomene: guestData.napomene,
        trajanje_minuti: trajanje,
        cijena: cijena,
        usluga_id: selectedService === 'ostalo' ? null : parseInt(selectedService),
        guest_ime: guestData.ime,
        guest_prezime: guestData.prezime,
        guest_telefon: guestData.telefon,
        guest_email: guestData.email || null
      });

      toast({
        title: "Termin uspješno zakazan",
        description: `Vaš termin kod ${doctorName} je zakazan za ${selectedDate.toLocaleDateString()} u ${selectedTime}.`
      });

      onOpenChange(false);
    } catch (error: any) {
      console.error('Error booking appointment:', error);
      toast({
        title: "Greška",
        description: error.response?.data?.message || "Došlo je do greške pri zakazivanju termina. Pokušajte ponovo.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      onOpenChange(isOpen);
      if (!isOpen) setStep('choice');
    }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 'choice' && 'Zakažite termin'}
            {step === 'guest' && 'Zakazivanje kao gost'}
          </DialogTitle>
        </DialogHeader>

        {step === 'choice' && (
          <div className="space-y-4 py-6">
            <p className="text-center text-muted-foreground mb-6">
              Izaberite kako želite da zakažete termin kod {doctorName}
            </p>
            <div className="grid gap-3">
              <Button
                variant="outline"
                size="lg"
                className="w-full h-auto py-4"
                onClick={() => setStep('guest')}
              >
                <Calendar className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Zakaži kao gost</div>
                  <div className="text-sm text-muted-foreground">Brzo zakazivanje bez registracije</div>
                </div>
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="w-full h-auto py-4"
                onClick={() => navigate('/auth')}
              >
                <LogIn className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Prijavi se</div>
                  <div className="text-sm text-muted-foreground">Ako već imaš nalog</div>
                </div>
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="w-full h-auto py-4"
                onClick={() => navigate('/auth')}
              >
                <UserPlus className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Registruj se</div>
                  <div className="text-sm text-muted-foreground">Kreiraj nalog za praćenje termina</div>
                </div>
              </Button>
            </div>
          </div>
        )}

        {step === 'guest' && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep('choice')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Nazad
            </Button>
            <form onSubmit={handleGuestBooking} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ime">Ime *</Label>
                  <Input
                    id="ime"
                    value={guestData.ime}
                    onChange={(e) => setGuestData({ ...guestData, ime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="prezime">Prezime *</Label>
                  <Input
                    id="prezime"
                    value={guestData.prezime}
                    onChange={(e) => setGuestData({ ...guestData, prezime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="telefon">Telefon *</Label>
                <Input
                  id="telefon"
                  type="tel"
                  value={guestData.telefon}
                  onChange={(e) => setGuestData({ ...guestData, telefon: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email (opcionalno)</Label>
                <Input
                  id="email"
                  type="email"
                  value={guestData.email}
                  onChange={(e) => setGuestData({ ...guestData, email: e.target.value })}
                />
              </div>

              <div>
                <Label>Usluga *</Label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger>
                    <SelectValue placeholder="Izaberite uslugu" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((service: any) => (
                      <SelectItem key={service.id} value={service.id.toString()}>
                        {service.naziv} - {service.cijena ? `${service.cijena} KM` : 'Cijena po dogovoru'} ({service.trajanje_minuti} min)
                      </SelectItem>
                    ))}
                    {doctorData?.prihvata_ostalo && (
                      <SelectItem value="ostalo">Ostalo</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {selectedService === 'ostalo' && (
                <div>
                  <Label htmlFor="otherService">Razlog posjete *</Label>
                  <Input
                    id="otherService"
                    value={otherService}
                    onChange={(e) => setOtherService(e.target.value)}
                    placeholder="Opišite razlog vaše posjete..."
                    required
                  />
                </div>
              )}

              <TimeSlotPicker
                workingHours={doctorData?.radno_vrijeme || {}}
                breaks={doctorData?.pauze || []}
                holidays={doctorData?.odmori || []}
                bookedSlots={bookedSlots}
                slotDuration={doctorData?.slot_trajanje_minuti || 30}
                selectedDate={selectedDate}
                selectedTime={selectedTime}
                onDateSelect={setSelectedDate}
                onTimeSelect={setSelectedTime}
              />

              <div>
                <Label htmlFor="napomene">Dodatne napomene (opcionalno)</Label>
                <Textarea
                  id="napomene"
                  placeholder="Bilo koje dodatne informacije..."
                  value={guestData.napomene}
                  onChange={(e) => setGuestData({ ...guestData, napomene: e.target.value })}
                  rows={3}
                />
              </div>

              <Button 
                type="submit" 
                variant="medical" 
                disabled={loading || !selectedDate || !selectedTime || !selectedService}
                className="w-full"
              >
                {loading ? 'Zakazujem...' : 'Zakaži termin'}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
