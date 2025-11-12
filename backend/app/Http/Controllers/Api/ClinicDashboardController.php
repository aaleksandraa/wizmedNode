<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Klinika;
use App\Models\Doktor;
use App\Models\Termin;
use Illuminate\Http\Request;

class ClinicDashboardController extends Controller
{
    /**
     * Get clinic's own profile
     */
    public function getProfile(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isClinic() && !$user->isAdmin()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $klinika = Klinika::where('user_id', $user->id)
            ->with(['doktori'])
            ->first();

        if (!$klinika) {
            return response()->json(['message' => 'Profil klinike nije pronađen.'], 404);
        }

        return response()->json($klinika);
    }

    /**
     * Update clinic's own profile
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isClinic() && !$user->isAdmin()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $klinika = Klinika::where('user_id', $user->id)->firstOrFail();

        $validated = $request->validate([
            'naziv' => 'sometimes|string',
            'opis' => 'nullable|string',
            'adresa' => 'sometimes|string',
            'grad' => 'sometimes|string',
            'telefon' => 'sometimes|string',
            'contact_email' => 'nullable|email',
            'website' => 'nullable|url',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'slike' => 'nullable|array',
            'radno_vrijeme' => 'nullable|array',
        ]);

        $klinika->update($validated);

        return response()->json([
            'message' => 'Profil uspješno ažuriran',
            'klinika' => $klinika
        ]);
    }

    /**
     * Get all appointments for clinic's doctors
     */
    public function getAppointments(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isClinic() && !$user->isAdmin()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $klinika = Klinika::where('user_id', $user->id)->firstOrFail();
        
        // Get all doctor IDs for this clinic
        $doctorIds = $klinika->doktori()->pluck('id');

        $query = Termin::whereIn('doktor_id', $doctorIds)
            ->with(['doktor', 'user', 'usluga'])
            ->orderBy('datum_vrijeme', 'desc');

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by doctor if provided
        if ($request->has('doktor_id')) {
            $query->where('doktor_id', $request->doktor_id);
        }

        // Date range filter
        if ($request->has('start_date')) {
            $query->where('datum_vrijeme', '>=', $request->start_date);
        }
        if ($request->has('end_date')) {
            $query->where('datum_vrijeme', '<=', $request->end_date);
        }

        $appointments = $query->paginate(20);

        return response()->json($appointments);
    }

    /**
     * Get clinic's doctors
     */
    public function getDoctors(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isClinic() && !$user->isAdmin()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $klinika = Klinika::where('user_id', $user->id)->firstOrFail();
        
        $doctors = $klinika->doktori()
            ->with(['specijalnostModel'])
            ->get();

        return response()->json($doctors);
    }

    /**
     * Update appointment status (for clinic staff)
     */
    public function updateAppointmentStatus(Request $request, $id)
    {
        $user = $request->user();
        
        if (!$user->isClinic() && !$user->isAdmin()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $klinika = Klinika::where('user_id', $user->id)->firstOrFail();
        $doctorIds = $klinika->doktori()->pluck('id');

        $termin = Termin::whereIn('doktor_id', $doctorIds)->findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:zakazan,potvrden,otkazan,zavrshen',
        ]);

        $termin->update($validated);

        return response()->json([
            'message' => 'Status termina ažuriran',
            'termin' => $termin->load(['doktor', 'user', 'usluga'])
        ]);
    }

    /**
     * Get clinic statistics
     */
    public function getStatistics(Request $request)
    {
        $user = $request->user();
        
        if (!$user->isClinic() && !$user->isAdmin()) {
            return response()->json(['message' => 'Nemate dozvolu za pristup.'], 403);
        }

        $klinika = Klinika::where('user_id', $user->id)->firstOrFail();
        $doctorIds = $klinika->doktori()->pluck('id');

        $today = now()->startOfDay();
        $thisMonth = now()->startOfMonth();

        $stats = [
            'total_doctors' => $klinika->doktori()->count(),
            'today_appointments' => Termin::whereIn('doktor_id', $doctorIds)
                ->whereDate('datum_vrijeme', $today)
                ->count(),
            'pending_appointments' => Termin::whereIn('doktor_id', $doctorIds)
                ->where('status', 'zakazan')
                ->whereDate('datum_vrijeme', '>=', $today)
                ->count(),
            'month_appointments' => Termin::whereIn('doktor_id', $doctorIds)
                ->where('datum_vrijeme', '>=', $thisMonth)
                ->count(),
            'completed_this_month' => Termin::whereIn('doktor_id', $doctorIds)
                ->where('status', 'zavrshen')
                ->where('datum_vrijeme', '>=', $thisMonth)
                ->count(),
        ];

        return response()->json($stats);
    }
}
