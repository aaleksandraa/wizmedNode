<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Recenzija;
use App\Models\Termin;
use App\Models\Doktor;
use App\Models\Klinika;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class RecenzijaController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'termin_id' => 'required|exists:termini,id',
            'recenziran_type' => 'required|in:App\Models\Doktor,App\Models\Klinika',
            'recenziran_id' => 'required|integer',
            'ocjena' => 'required|integer|min:1|max:5',
            'komentar' => 'nullable|string|max:1000',
        ]);

        $user = auth()->user();
        
        if (!$user || $user->tip !== 'pacijent') {
            return response()->json(['error' => 'Samo pacijenti mogu ostavljati recenzije'], 403);
        }

        $termin = Termin::find($validated['termin_id']);
        
        if ($termin->user_id !== $user->id) {
            return response()->json(['error' => 'Možete recenzirati samo svoje termine'], 403);
        }

        if ($termin->status !== 'završen') {
            return response()->json(['error' => 'Možete recenzirati samo završene termine'], 403);
        }

        if ($termin->datum_vrijeme > now()) {
            return response()->json(['error' => 'Možete recenzirati samo prošle termine'], 403);
        }

        $existingRecenzija = Recenzija::where('user_id', $user->id)
            ->where('termin_id', $validated['termin_id'])
            ->first();

        if ($existingRecenzija) {
            return response()->json(['error' => 'Već ste ostavili recenziju za ovaj termin'], 403);
        }

        $recenzija = Recenzija::create([
            'user_id' => $user->id,
            'termin_id' => $validated['termin_id'],
            'recenziran_type' => $validated['recenziran_type'],
            'recenziran_id' => $validated['recenziran_id'],
            'ocjena' => $validated['ocjena'],
            'komentar' => $validated['komentar'],
        ]);

        $this->updateAverageRating($validated['recenziran_type'], $validated['recenziran_id']);

        return response()->json($recenzija->load('user'), 201);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'ocjena' => 'required|integer|min:1|max:5',
            'komentar' => 'nullable|string|max:1000',
        ]);

        $recenzija = Recenzija::findOrFail($id);
        $user = auth()->user();

        if ($recenzija->user_id !== $user->id) {
            return response()->json(['error' => 'Možete editovati samo svoje recenzije'], 403);
        }

        $recenzija->update($validated);

        $this->updateAverageRating($recenzija->recenziran_type, $recenzija->recenziran_id);

        return response()->json($recenzija->load('user'));
    }

    public function destroy($id)
    {
        $recenzija = Recenzija::findOrFail($id);
        $user = auth()->user();

        if ($user->tip === 'pacijent' && $recenzija->user_id !== $user->id) {
            return response()->json(['error' => 'Možete obrisati samo svoje recenzije'], 403);
        }

        if ($user->tip !== 'admin' && $user->tip !== 'pacijent') {
            return response()->json(['error' => 'Nemate dozvolu za brisanje recenzija'], 403);
        }

        $recenziranType = $recenzija->recenziran_type;
        $recenziranId = $recenzija->recenziran_id;

        $recenzija->delete();

        $this->updateAverageRating($recenziranType, $recenziranId);

        return response()->json(['message' => 'Recenzija obrisana'], 200);
    }

    public function addResponse(Request $request, $id)
    {
        $validated = $request->validate([
            'odgovor' => 'required|string|max:1000',
        ]);

        $recenzija = Recenzija::findOrFail($id);
        $user = auth()->user();

        if ($recenzija->odgovor) {
            return response()->json(['error' => 'Već ste odgovorili na ovu recenziju'], 403);
        }

        $canRespond = false;

        if ($user->tip === 'doktor' && $recenzija->recenziran_type === 'App\Models\Doktor') {
            $doktor = Doktor::where('user_id', $user->id)->first();
            if ($doktor && $doktor->id === $recenzija->recenziran_id) {
                $canRespond = true;
            }
        }

        if ($user->tip === 'klinika' && $recenzija->recenziran_type === 'App\Models\Klinika') {
            $klinika = Klinika::where('user_id', $user->id)->first();
            if ($klinika && $klinika->id === $recenzija->recenziran_id) {
                $canRespond = true;
            }
        }

        if (!$canRespond) {
            return response()->json(['error' => 'Možete odgovoriti samo na recenzije na svom profilu'], 403);
        }

        $recenzija->update([
            'odgovor' => $validated['odgovor'],
            'odgovor_datum' => now(),
        ]);

        return response()->json($recenzija->load('user'));
    }

    public function getByDoktor($doktorId)
    {
        $recenzije = Recenzija::where('recenziran_type', 'App\Models\Doktor')
            ->where('recenziran_id', $doktorId)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($recenzije);
    }

    public function getByKlinika($klinikaId)
    {
        $recenzije = Recenzija::where('recenziran_type', 'App\Models\Klinika')
            ->where('recenziran_id', $klinikaId)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($recenzije);
    }

    public function canReview($terminId)
    {
        $user = auth()->user();
        
        if (!$user || $user->tip !== 'pacijent') {
            return response()->json(['can_review' => false, 'reason' => 'Samo pacijenti mogu recenzirati']);
        }

        $termin = Termin::find($terminId);
        
        if (!$termin) {
            return response()->json(['can_review' => false, 'reason' => 'Termin ne postoji']);
        }

        if ($termin->user_id !== $user->id) {
            return response()->json(['can_review' => false, 'reason' => 'Nije vaš termin']);
        }

        if ($termin->status !== 'završen') {
            return response()->json(['can_review' => false, 'reason' => 'Termin nije završen']);
        }

        if ($termin->datum_vrijeme > now()) {
            return response()->json(['can_review' => false, 'reason' => 'Termin je u budućnosti']);
        }

        $existingRecenzija = Recenzija::where('user_id', $user->id)
            ->where('termin_id', $terminId)
            ->first();

        if ($existingRecenzija) {
            return response()->json(['can_review' => false, 'reason' => 'Već ste recenzirali', 'recenzija_id' => $existingRecenzija->id]);
        }

        return response()->json(['can_review' => true]);
    }

    private function updateAverageRating($type, $id)
    {
        $avgRating = Recenzija::where('recenziran_type', $type)
            ->where('recenziran_id', $id)
            ->avg('ocjena');
        
        $count = Recenzija::where('recenziran_type', $type)
            ->where('recenziran_id', $id)
            ->count();

        if ($type === 'App\Models\Doktor') {
            Doktor::where('id', $id)->update([
                'ocjena' => $avgRating ? round($avgRating, 1) : 0,
                'broj_ocjena' => $count,
            ]);
        } elseif ($type === 'App\Models\Klinika') {
            Klinika::where('id', $id)->update([
                'ocjena' => $avgRating ? round($avgRating, 1) : 0,
                'broj_ocjena' => $count,
            ]);
        }
    }
}
