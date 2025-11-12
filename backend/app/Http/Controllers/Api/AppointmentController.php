<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Termin;
use App\Models\Doktor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    /**
     * Get user's appointments
     */
    public function myAppointments(Request $request)
    {
        $user = $request->user();
        
        $query = Termin::where('user_id', $user->id)
            ->with(['doktor:id,ime,prezime,specijalnost,telefon,lokacija', 'usluga']);

        // Filters
        if ($request->has('status')) {
            $query->byStatus($request->status);
        }

        if ($request->has('filter')) {
            switch ($request->filter) {
                case 'upcoming':
                    $query->upcoming();
                    break;
                case 'past':
                    $query->past();
                    break;
                case 'cancelled':
                    $query->cancelled();
                    break;
            }
        } else {
            $query->orderBy('datum_vrijeme', 'desc');
        }

        $appointments = $query->paginate(15);

        return response()->json($appointments);
    }

    /**
     * Create appointment (authenticated user)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'doktor_id' => 'required|exists:doktori,id',
            'usluga_id' => 'nullable|exists:usluge,id',
            'datum_vrijeme' => 'required|date|after:now',
            'razlog' => 'required|string',
            'napomene' => 'nullable|string',
            'trajanje_minuti' => 'required|integer|min:5',
            'cijena' => 'nullable|numeric',
        ]);

        // Lock for concurrency protection
        DB::beginTransaction();
        try {
            // Calculate appointment end time
            $appointmentStart = strtotime($validated['datum_vrijeme']);
            $appointmentEnd = $appointmentStart + ($validated['trajanje_minuti'] * 60);

            // Check if slot is available (check for overlapping appointments)
            $overlappingAppointment = Termin::where('doktor_id', $validated['doktor_id'])
                ->whereIn('status', ['zakazan', 'potvrdjen'])
                ->where(function($query) use ($validated, $appointmentStart, $appointmentEnd) {
                    // Check if new appointment overlaps with existing ones
                    $query->where(function($q) use ($validated, $appointmentStart, $appointmentEnd) {
                        // New appointment starts during existing appointment
                        $q->whereRaw('? >= datum_vrijeme AND ? < DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['datum_vrijeme']]);
                    })
                    ->orWhere(function($q) use ($validated, $appointmentStart, $appointmentEnd) {
                        // New appointment ends during existing appointment
                        $q->whereRaw('DATE_ADD(?, INTERVAL ? MINUTE) > datum_vrijeme AND DATE_ADD(?, INTERVAL ? MINUTE) <= DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['trajanje_minuti'], $validated['datum_vrijeme'], $validated['trajanje_minuti']]);
                    })
                    ->orWhere(function($q) use ($validated) {
                        // New appointment completely covers existing appointment
                        $q->whereRaw('datum_vrijeme >= ? AND DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE) <= DATE_ADD(?, INTERVAL ? MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['datum_vrijeme'], $validated['trajanje_minuti']]);
                    });
                })
                ->lockForUpdate()
                ->first();

            if ($overlappingAppointment) {
                DB::rollBack();
                return response()->json([
                    'message' => 'Ovaj termin se preklapa sa već zakazanim terminom. Molimo izaberite drugo vrijeme.'
                ], 422);
            }

            $appointment = Termin::create([
                'user_id' => $user->id,
                'doktor_id' => $validated['doktor_id'],
                'usluga_id' => $validated['usluga_id'],
                'datum_vrijeme' => $validated['datum_vrijeme'],
                'razlog' => $validated['razlog'],
                'napomene' => $validated['napomene'] ?? null,
                'trajanje_minuti' => $validated['trajanje_minuti'],
                'cijena' => $validated['cijena'] ?? null,
                'status' => 'zakazan',
            ]);

            DB::commit();

            $appointment->load(['doktor', 'usluga']);

            return response()->json([
                'message' => 'Termin uspješno zakazan',
                'appointment' => $appointment
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Greška pri zakazivanju termina'
            ], 500);
        }
    }

    /**
     * Create guest appointment (no authentication required)
     */
    public function storeGuest(Request $request)
    {
        $validated = $request->validate([
            'doktor_id' => 'required|exists:doktori,id',
            'usluga_id' => 'nullable|exists:usluge,id',
            'datum_vrijeme' => 'required|date|after:now',
            'razlog' => 'required|string',
            'napomene' => 'nullable|string',
            'trajanje_minuti' => 'required|integer|min:5',
            'cijena' => 'nullable|numeric',
            'guest_ime' => 'required|string|max:255',
            'guest_prezime' => 'required|string|max:255',
            'guest_telefon' => 'required|string|max:20',
            'guest_email' => 'nullable|email',
        ]);

        DB::beginTransaction();
        try {
            // Calculate appointment end time
            $appointmentStart = strtotime($validated['datum_vrijeme']);
            $appointmentEnd = $appointmentStart + ($validated['trajanje_minuti'] * 60);

            // Check if slot is available (check for overlapping appointments)
            $overlappingAppointment = Termin::where('doktor_id', $validated['doktor_id'])
                ->whereIn('status', ['zakazan', 'potvrdjen'])
                ->where(function($query) use ($validated) {
                    // Check if new appointment overlaps with existing ones
                    $query->where(function($q) use ($validated) {
                        // New appointment starts during existing appointment
                        $q->whereRaw('? >= datum_vrijeme AND ? < DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['datum_vrijeme']]);
                    })
                    ->orWhere(function($q) use ($validated) {
                        // New appointment ends during existing appointment
                        $q->whereRaw('DATE_ADD(?, INTERVAL ? MINUTE) > datum_vrijeme AND DATE_ADD(?, INTERVAL ? MINUTE) <= DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['trajanje_minuti'], $validated['datum_vrijeme'], $validated['trajanje_minuti']]);
                    })
                    ->orWhere(function($q) use ($validated) {
                        // New appointment completely covers existing appointment
                        $q->whereRaw('datum_vrijeme >= ? AND DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE) <= DATE_ADD(?, INTERVAL ? MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['datum_vrijeme'], $validated['trajanje_minuti']]);
                    });
                })
                ->lockForUpdate()
                ->first();

            if ($overlappingAppointment) {
                DB::rollBack();
                return response()->json([
                    'message' => 'Ovaj termin se preklapa sa već zakazanim terminom. Molimo izaberite drugo vrijeme.'
                ], 422);
            }

            $appointment = Termin::create([
                'user_id' => null,
                'doktor_id' => $validated['doktor_id'],
                'usluga_id' => $validated['usluga_id'],
                'datum_vrijeme' => $validated['datum_vrijeme'],
                'razlog' => $validated['razlog'],
                'napomene' => $validated['napomene'] ?? null,
                'trajanje_minuti' => $validated['trajanje_minuti'],
                'cijena' => $validated['cijena'] ?? null,
                'guest_ime' => $validated['guest_ime'],
                'guest_prezime' => $validated['guest_prezime'],
                'guest_telefon' => $validated['guest_telefon'],
                'guest_email' => $validated['guest_email'] ?? null,
                'status' => 'zakazan',
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Termin uspješno zakazan',
                'appointment' => $appointment
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Greška pri zakazivanju termina'
            ], 500);
        }
    }

    /**
     * Reschedule appointment
     */
    public function reschedule(Request $request, $id)
    {
        $user = $request->user();
        $appointment = Termin::findOrFail($id);

        if ($appointment->user_id !== $user->id) {
            return response()->json(['message' => 'Nemate dozvolu.'], 403);
        }

        if (!$appointment->canBeRescheduled()) {
            return response()->json(['message' => 'Ovaj termin ne može biti promijenjen.'], 422);
        }

        $validated = $request->validate([
            'datum_vrijeme' => 'required|date|after:now',
        ]);

        DB::beginTransaction();
        try {
            // Check if new time slot is available (check for overlapping appointments)
            $overlappingAppointment = Termin::where('doktor_id', $appointment->doktor_id)
                ->where('id', '!=', $id)
                ->whereIn('status', ['zakazan', 'potvrdjen'])
                ->where(function($query) use ($validated, $appointment) {
                    // Check if new appointment overlaps with existing ones
                    $query->where(function($q) use ($validated) {
                        // New appointment starts during existing appointment
                        $q->whereRaw('? >= datum_vrijeme AND ? < DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['datum_vrijeme']]);
                    })
                    ->orWhere(function($q) use ($validated, $appointment) {
                        // New appointment ends during existing appointment
                        $q->whereRaw('DATE_ADD(?, INTERVAL ? MINUTE) > datum_vrijeme AND DATE_ADD(?, INTERVAL ? MINUTE) <= DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE)', 
                            [$validated['datum_vrijeme'], $appointment->trajanje_minuti, $validated['datum_vrijeme'], $appointment->trajanje_minuti]);
                    })
                    ->orWhere(function($q) use ($validated, $appointment) {
                        // New appointment completely covers existing appointment
                        $q->whereRaw('datum_vrijeme >= ? AND DATE_ADD(datum_vrijeme, INTERVAL trajanje_minuti MINUTE) <= DATE_ADD(?, INTERVAL ? MINUTE)', 
                            [$validated['datum_vrijeme'], $validated['datum_vrijeme'], $appointment->trajanje_minuti]);
                    });
                })
                ->lockForUpdate()
                ->first();

            if ($overlappingAppointment) {
                DB::rollBack();
                return response()->json(['message' => 'Novi termin se preklapa sa već zakazanim terminom. Molimo izaberite drugo vrijeme.'], 422);
            }

            $appointment->update([
                'datum_vrijeme' => $validated['datum_vrijeme'],
                'status' => 'zakazan',
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Termin uspješno promijenjen',
                'appointment' => $appointment
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Greška pri promjeni termina'], 500);
        }
    }

    /**
     * Cancel appointment
     */
    public function cancel($id)
    {
        $user = auth()->user();
        $appointment = Termin::findOrFail($id);

        if ($appointment->user_id !== $user->id) {
            return response()->json(['message' => 'Nemate dozvolu.'], 403);
        }

        if (!$appointment->canBeCancelled()) {
            return response()->json(['message' => 'Ovaj termin ne može biti otkazan.'], 422);
        }

        $appointment->update(['status' => 'otkazan']);

        return response()->json(['message' => 'Termin uspješno otkazan']);
    }

    /**
     * Get doctor's appointments (for doctor role)
     */
    public function doctorAppointments(Request $request)
    {
        $user = $request->user();

        if (!$user->isDoctor()) {
            return response()->json(['message' => 'Nemate dozvolu.'], 403);
        }

        $doktor = Doktor::where('email', $user->email)->firstOrFail();

        $appointments = Termin::where('doktor_id', $doktor->id)
            ->with(['user:id,ime,prezime,telefon', 'usluga'])
            ->orderBy('datum_vrijeme', 'asc')
            ->get();

        return response()->json($appointments);
    }

    /**
     * Update appointment status (for doctor role)
     */
    public function updateStatus(Request $request, $id)
    {
        $user = $request->user();

        if (!$user->isDoctor()) {
            return response()->json(['message' => 'Nemate dozvolu.'], 403);
        }

        $doktor = Doktor::where('email', $user->email)->firstOrFail();
        $appointment = Termin::where('doktor_id', $doktor->id)->findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:zakazan,potvrdjen,otkazan,završen',
        ]);

        $oldStatus = $appointment->status;
        $appointment->update(['status' => $validated['status']]);

        if ($oldStatus !== 'završen' && $validated['status'] === 'završen') {
            \App\Jobs\SendReviewReminderEmail::dispatch($appointment)->delay(now()->addMinutes(5));
        }

        return response()->json([
            'message' => 'Status termina ažuriran',
            'appointment' => $appointment
        ]);
    }

    /**
     * Create manual appointment (for doctor role)
     */
    public function storeManual(Request $request)
    {
        $user = $request->user();

        if (!$user->isDoctor()) {
            return response()->json(['message' => 'Nemate dozvolu.'], 403);
        }

        $doktor = Doktor::where('email', $user->email)->firstOrFail();

        $validated = $request->validate([
            'datum_vrijeme' => 'required|date',
            'razlog' => 'required|string',
            'napomene' => 'nullable|string',
            'guest_ime' => 'required|string',
            'guest_prezime' => 'required|string',
            'guest_telefon' => 'required|string',
            'guest_email' => 'nullable|email',
            'trajanje_minuti' => 'nullable|integer',
        ]);

        $appointment = Termin::create([
            'user_id' => null,
            'doktor_id' => $doktor->id,
            'datum_vrijeme' => $validated['datum_vrijeme'],
            'razlog' => $validated['razlog'],
            'napomene' => $validated['napomene'] ?? null,
            'guest_ime' => $validated['guest_ime'],
            'guest_prezime' => $validated['guest_prezime'],
            'guest_telefon' => $validated['guest_telefon'],
            'guest_email' => $validated['guest_email'] ?? null,
            'trajanje_minuti' => $validated['trajanje_minuti'] ?? $doktor->slot_trajanje_minuti,
            'status' => 'zakazan',
        ]);

        return response()->json([
            'message' => 'Termin uspješno kreiran',
            'appointment' => $appointment
        ], 201);
    }
}
