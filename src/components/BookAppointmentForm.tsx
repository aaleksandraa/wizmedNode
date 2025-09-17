import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Calendar, Clock } from 'lucide-react';

interface BookAppointmentFormProps {
  doctorId: string;
  doctorName: string;
  onSuccess: () => void;
}

export function BookAppointmentForm({ doctorId, doctorName, onSuccess }: BookAppointmentFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    datum: '',
    vrijeme: '',
    razlog: '',
    napomene: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const datumVrijeme = new Date(`${formData.datum}T${formData.vrijeme}`);
      
      const { error } = await supabase
        .from('termini')
        .insert({
          user_id: user.id,
          doktor_id: doctorId,
          datum_vrijeme: datumVrijeme.toISOString(),
          razlog: formData.razlog,
          napomene: formData.napomene
        });

      if (error) throw error;

      toast({
        title: "Termin uspješno zakazan",
        description: `Vaš termin kod ${doctorName} je zakazan za ${formData.datum} u ${formData.vrijeme}.`
      });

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Get tomorrow's date as minimum date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="datum">Datum</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="datum"
              name="datum"
              type="date"
              required
              min={minDate}
              value={formData.datum}
              onChange={handleInputChange}
              className="pl-10"
            />
          </div>
        </div>
        
        <div>
          <Label htmlFor="vrijeme">Vrijeme</Label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="vrijeme"
              name="vrijeme"
              type="time"
              required
              min="08:00"
              max="17:00"
              value={formData.vrijeme}
              onChange={handleInputChange}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="razlog">Razlog posjete</Label>
        <Input
          id="razlog"
          name="razlog"
          required
          placeholder="Opišite razlog vaše posjete..."
          value={formData.razlog}
          onChange={handleInputChange}
        />
      </div>

      <div>
        <Label htmlFor="napomene">Dodatne napomene (opcionalno)</Label>
        <Textarea
          id="napomene"
          name="napomene"
          placeholder="Bilo koje dodatne informacije..."
          value={formData.napomene}
          onChange={handleInputChange}
          rows={3}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button 
          type="submit" 
          variant="medical" 
          disabled={loading}
          className="flex-1"
        >
          {loading ? 'Zakazujem...' : 'Zakaži termin'}
        </Button>
      </div>
    </form>
  );
}