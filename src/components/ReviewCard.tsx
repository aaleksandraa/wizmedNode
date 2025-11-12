import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { reviewsAPI, Recenzija } from '@/services/reviewsAPI';
import { useAuth } from '@/contexts/AuthContext';

interface ReviewCardProps {
  recenzija: Recenzija;
  onUpdate?: () => void;
  canRespond?: boolean;
}

export const ReviewCard = ({ recenzija, onUpdate, canRespond = false }: ReviewCardProps) => {
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [odgovor, setOdgovor] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleAddResponse = async () => {
    if (!odgovor.trim()) return;
    
    setLoading(true);
    try {
      await reviewsAPI.addResponse(recenzija.id, odgovor);
      setShowResponseForm(false);
      setOdgovor('');
      onUpdate?.();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Greška pri dodavanju odgovora');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Da li ste sigurni da želite obrisati ovu recenziju?')) return;
    
    setLoading(true);
    try {
      await reviewsAPI.delete(recenzija.id);
      onUpdate?.();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Greška pri brisanju recenzije');
    } finally {
      setLoading(false);
    }
  };

  const canDelete = user && (user.tip === 'admin' || (user.tip === 'pacijent' && user.id === recenzija.user_id));

  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-lg">
                {recenzija.user.ime} {recenzija.user.prezime}
              </h4>
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < recenzija.ocjena
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date(recenzija.created_at).toLocaleDateString('bs-BA', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          {canDelete && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleDelete}
              disabled={loading}
            >
              Obriši
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {recenzija.komentar && (
          <p className="text-gray-700 mb-3">{recenzija.komentar}</p>
        )}
        
        {recenzija.odgovor && (
          <div className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-500 mt-3">
            <div className="flex items-start gap-2">
              <MessageSquare className="h-5 w-5 text-blue-500 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-sm text-blue-900 mb-1">Odgovor:</p>
                <p className="text-gray-700">{recenzija.odgovor}</p>
                {recenzija.odgovor_datum && (
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(recenzija.odgovor_datum).toLocaleDateString('bs-BA')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {canRespond && !recenzija.odgovor && !showResponseForm && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowResponseForm(true)}
            className="mt-3"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Odgovori
          </Button>
        )}

        {showResponseForm && (
          <div className="mt-3 space-y-2">
            <Textarea
              placeholder="Napišite odgovor..."
              value={odgovor}
              onChange={(e) => setOdgovor(e.target.value)}
              rows={3}
            />
            <div className="flex gap-2">
              <Button 
                onClick={handleAddResponse} 
                disabled={loading || !odgovor.trim()}
                size="sm"
              >
                Pošalji
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowResponseForm(false);
                  setOdgovor('');
                }}
                size="sm"
              >
                Otkaži
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

