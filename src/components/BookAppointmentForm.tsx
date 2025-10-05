import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { TimeSlotPicker } from '@/components/TimeSlotPicker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface BookAppointmentFormProps {
  doctorId: string;
  doctorName: string;
  onSuccess: () => void;
}

export function BookAppointmentForm({ doctorId, doctorName, onSuccess }: BookAppointmentFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [doctorData, setDoctorData] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [bookedSlots, setBookedSlots] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [otherService, setOtherService] = useState('');
  const [formData, setFormData] = useState({
    napomene: ''
  });

  useEffect(() => {
    fetchDoctorData();
    fetchServices();
    fetchBookedSlots();
  }, [doctorId]);

  const fetchDoctorData = async () => {
    const { data } = await supabase
      .from('doktori')
      .select('radno_vrijeme, pauze, odmori, slot_trajanje_minuti, prihvata_ostalo')
      .eq('id', doctorId)
      .single();
    
    if (data) {
      setDoctorData(data);
    }
  };

  const fetchServices = async () => {
    const { data } = await supabase
      .from('usluge')
      .select('*')
      .eq('doktor_id', doctorId)
      .eq('aktivan', true);
    
    if (data) {
      setServices(data);
    }
  };

  const fetchBookedSlots = async () => {
    const { data } = await supabase
      .from('termini')
      .select('datum_vrijeme, trajanje_minuti')
      .eq('doktor_id', doctorId)
      .in('status', ['zakazan', 'potvrden']);
    
    if (data) {
      setBookedSlots(data);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedDate || !selectedTime) return;

    const razlog = selectedService === 'ostalo' ? otherService : 
                   services.find(s => s.id === selectedService)?.naziv || '';
    
    if (!razlog) {
      toast({
        title: "Greška",
        description: "Molimo izaberite uslugu ili unesite razlog posjete.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const [hours, minutes] = selectedTime.split(':');
      const datumVrijeme = new Date(selectedDate);
      datumVrijeme.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const selectedServiceData = services.find(s => s.id === selectedService);
      const trajanje = selectedServiceData?.trajanje_minuti || doctorData?.slot_trajanje_minuti || 30;
      const cijena = selectedServiceData?.cijena || null;
      
      const { error } = await supabase
        .from('termini')
        .insert({
          user_id: user.id,
          doktor_id: doctorId,
          datum_vrijeme: datumVrijeme.toISOString(),
          razlog: razlog,
          napomene: formData.napomene,
          trajanje_minuti: trajanje,
          cijena: cijena,
          usluga_id: selectedService === 'ostalo' ? null : selectedService
        });

      if (error) throw error;

      toast({
        title: "Termin uspješno zakazan",
        description: `Vaš termin kod ${doctorName} je zakazan za ${selectedDate.toLocaleDateString()} u ${selectedTime}.`
      });

      await fetchBookedSlots();
      setSelectedTime('');

      onSuccess();
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: "Greška",
        description: "Došlo je do greške pri zakazivanju termina. Pokušajte ponovo.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!doctorData) {
    return <div>Učitavanje...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Usluga</Label>
        <Select value={selectedService} onValueChange={setSelectedService}>
          <SelectTrigger>
            <SelectValue placeholder="Izaberite uslugu" />
          </SelectTrigger>
          <SelectContent>
            {services.map((service) => (
              <SelectItem key={service.id} value={service.id}>
                {service.naziv} - {service.cijena ? `${service.cijena} KM` : 'Cijena po dogovoru'} ({service.trajanje_minuti} min)
              </SelectItem>
            ))}
            {doctorData.prihvata_ostalo && (
              <SelectItem value="ostalo">Ostalo</SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>

      {selectedService === 'ostalo' && (
        <div>
          <Label htmlFor="otherService">Razlog posjete</Label>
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
        workingHours={doctorData.radno_vrijeme || {}}
        breaks={doctorData.pauze || []}
        holidays={doctorData.odmori || []}
        bookedSlots={bookedSlots}
        slotDuration={doctorData.slot_trajanje_minuti || 30}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        onDateSelect={setSelectedDate}
        onTimeSelect={setSelectedTime}
      />

      <div>
        <Label htmlFor="napomene">Dodatne napomene (opcionalno)</Label>
        <Textarea
          id="napomene"
          name="napomene"
          placeholder="Bilo koje dodatne informacije..."
          value={formData.napomene}
          onChange={(e) => setFormData({ napomene: e.target.value })}
          rows={3}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button 
          type="submit" 
          variant="medical" 
          disabled={loading || !selectedDate || !selectedTime || !selectedService}
          className="flex-1"
        >
          {loading ? 'Zakazujem...' : 'Zakaži termin'}
        </Button>
      </div>
    </form>
  );
}