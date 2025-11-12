<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doktor;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    /**
     * Get list of doctors with filters
     */
    public function index(Request $request)
    {
        $query = Doktor::query()
            ->with(['specijalnostModel', 'klinika', 'specijalnosti']);

        // Filters
        if ($request->has('grad')) {
            $query->byCity($request->grad);
        }

        if ($request->has('specijalnost')) {
            $query->bySpecialty($request->specijalnost);
        }

        if ($request->has('klinika_id')) {
            $query->where('klinika_id', $request->klinika_id);
        }

        if ($request->has('search')) {
            $query->search($request->search);
        }

        if ($request->boolean('prihvata_online')) {
            $query->acceptingOnline();
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'ocjena');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $doctors = $query->paginate($perPage);

        return response()->json($doctors);
    }

    /**
     * Get doctor by slug
     */
    public function show($slug)
    {
        $doktor = Doktor::where('slug', $slug)
            ->with(['specijalnostModel', 'klinika', 'specijalnosti', 'usluge' => function($query) {
                $query->where('aktivan', true);
            }, 'ocjene' => function($query) {
                $query->with('user:id,ime,prezime')->latest()->limit(10);
            }])
            ->firstOrFail();

        return response()->json($doktor);
    }

    /**
     * Get doctor by ID
     */
    public function showById($id)
    {
        $doktor = Doktor::where('id', $id)
            ->with(['specijalnostModel', 'klinika', 'specijalnosti', 'usluge' => function($query) {
                $query->where('aktivan', true);
            }, 'ocjene' => function($query) {
                $query->with('user:id,ime,prezime')->latest()->limit(10);
            }])
            ->firstOrFail();

        return response()->json($doktor);
    }

    /**
     * Get available time slots for doctor
     */
    public function availableSlots(Request $request, $id)
    {
        $request->validate([
            'date' => 'required|date|after_or_equal:today',
        ]);

        $doktor = Doktor::findOrFail($id);
        $date = $request->date;
        
        // Get doctor's working hours for the day
        $dayOfWeek = strtolower(date('l', strtotime($date)));
        $radnoVrijeme = $doktor->radno_vrijeme[$dayOfWeek] ?? null;

        if (!$radnoVrijeme || !$radnoVrijeme['radi']) {
            return response()->json(['slots' => []]);
        }

        // Generate time slots
        $slots = $this->generateTimeSlots(
            $radnoVrijeme['od'],
            $radnoVrijeme['do'],
            $doktor->slot_trajanje_minuti
        );

        // Get all booked appointments for the day
        $bookedAppointments = $doktor->termini()
            ->whereDate('datum_vrijeme', $date)
            ->whereIn('status', ['zakazan', 'potvrden'])
            ->select('datum_vrijeme', 'trajanje_minuti')
            ->get();

        // Remove booked slots (considering appointment duration)
        $bookedSlots = [];
        foreach ($bookedAppointments as $appointment) {
            $startTime = strtotime($appointment->datum_vrijeme);
            $duration = $appointment->trajanje_minuti;
            $slotDuration = $doktor->slot_trajanje_minuti;
            
            // Block all slots that overlap with this appointment
            $slotsToBlock = ceil($duration / $slotDuration);
            for ($i = 0; $i < $slotsToBlock; $i++) {
                $blockedTime = date('H:i', $startTime + ($i * $slotDuration * 60));
                $bookedSlots[] = $blockedTime;
            }
        }

        $availableSlots = array_diff($slots, array_unique($bookedSlots));

        return response()->json(['slots' => array_values($availableSlots)]);
    }

    /**
     * Get booked slots for doctor
     */
    public function bookedSlots(Request $request, $id)
    {
        $doktor = Doktor::findOrFail($id);
        
        $startDate = $request->get('start_date', now()->toDateString());
        $endDate = $request->get('end_date', now()->addMonth()->toDateString());

        $bookedSlots = $doktor->termini()
            ->whereBetween('datum_vrijeme', [$startDate, $endDate])
            ->whereIn('status', ['zakazan', 'potvrden'])
            ->select('datum_vrijeme', 'trajanje_minuti')
            ->get();

        return response()->json(['booked_slots' => $bookedSlots]);
    }

    /**
     * Get doctor's own profile (for authenticated doctor)
     */
    public function myProfile(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isDoctor()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $doktor = Doktor::where('email', $user->email)
            ->with(['specijalnostModel', 'klinika', 'usluge', 'specijalnosti'])
            ->first();

        if (!$doktor) {
            return response()->json(['message' => 'Profil doktora nije pronađen.'], 404);
        }

        return response()->json($doktor);
    }

    /**
     * Update doctor's own profile
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isDoctor()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $doktor = Doktor::where('email', $user->email)->firstOrFail();

        $validated = $request->validate([
            'telefon' => 'sometimes|string|max:20',
            'opis' => 'sometimes|string',
            'lokacija' => 'sometimes|string',
            'postanski_broj' => 'sometimes|string|max:10',
            'mjesto' => 'sometimes|string',
            'opstina' => 'sometimes|string',
            'latitude' => 'sometimes|numeric',
            'longitude' => 'sometimes|numeric',
            'google_maps_link' => 'sometimes|nullable|url',
            'slika_profila' => 'sometimes|string',
            'klinika_id' => 'sometimes|nullable|exists:klinike,id',
            'specialty_ids' => 'sometimes|array',
            'specialty_ids.*' => 'exists:specijalnosti,id',
            'prihvata_online' => 'sometimes|boolean',
            'slot_trajanje_minuti' => 'sometimes|integer|min:5|max:120',
            'radno_vrijeme' => 'sometimes|array',
            'pauze' => 'sometimes|array',
            'odmori' => 'sometimes|array',
        ]);

        $specialtyIds = $validated['specialty_ids'] ?? null;
        unset($validated['specialty_ids']);

        $doktor->update($validated);

        // Sync specialties if provided
        if ($specialtyIds !== null) {
            $doktor->specijalnosti()->sync($specialtyIds);
        }

        return response()->json([
            'message' => 'Profil uspješno ažuriran',
            'doktor' => $doktor->fresh()->load('specijalnosti')
        ]);
    }

    /**
     * Update doctor's schedule
     */
    public function updateSchedule(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isDoctor()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $doktor = Doktor::where('email', $user->email)->firstOrFail();

        $validated = $request->validate([
            'radno_vrijeme' => 'sometimes|array',
            'pauze' => 'sometimes|array',
            'odmori' => 'sometimes|array',
        ]);

        $doktor->update($validated);

        return response()->json([
            'message' => 'Raspored uspješno ažuriran',
            'doktor' => $doktor
        ]);
    }

    /**
     * Helper function to generate time slots
     */
    private function generateTimeSlots($start, $end, $interval)
    {
        $slots = [];
        $current = strtotime($start);
        $end = strtotime($end);

        while ($current < $end) {
            $slots[] = date('H:i', $current);
            $current = strtotime("+{$interval} minutes", $current);
        }

        return $slots;
    }
}
