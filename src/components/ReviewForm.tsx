import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';
import { reviewsAPI, CreateRecenzijaData } from '@/services/reviewsAPI';

interface ReviewFormProps {
  terminId: number;
  recenziranType: string;
  recenziranId: number;
  onSuccess: () => void;
  onCancel?: () => void;
}

export const ReviewForm = ({ terminId, recenziranType, recenziranId, onSuccess, onCancel }: ReviewFormProps) => {
  const [ocjena, setOcjena] = useState(0);
  const [hoveredOcjena, setHoveredOcjena] = useState(0);
  const [komentar, setKomentar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (ocjena === 0) {
      setError('Molimo izaberite ocjenu');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data: CreateRecenzijaData = {
        termin_id: terminId,
        recenziran_type: recenziranType,
        recenziran_id: recenziranId,
        ocjena,
        komentar: komentar.trim() || undefined,
      };

      await reviewsAPI.create(data);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Greška pri kreiranju recenzije');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ocijenite svoj termin</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Ocjena</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setOcjena(star)}
                  onMouseEnter={() => setHoveredOcjena(star)}
                  onMouseLeave={() => setHoveredOcjena(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= (hoveredOcjena || ocjena)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Komentar (opcionalno)
            </label>
            <Textarea
              placeholder="Podijelite svoje iskustvo..."
              value={komentar}
              onChange={(e) => setKomentar(e.target.value)}
              rows={4}
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {komentar.length}/1000 karaktera
            </p>
          </div>

          {error && (
            <div className="text-red-500 text-sm bg-red-50 p-3 rounded">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button type="submit" disabled={loading || ocjena === 0}>
              {loading ? 'Šaljem...' : 'Pošalji recenziju'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Otkaži
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

