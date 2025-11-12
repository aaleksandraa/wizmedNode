<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\{User, Doktor, Klinika, Grad, Specijalnost};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    // Users Management
    public function getUsers(Request $request)
    {
        $users = User::with('roles')->paginate(20);
        return response()->json($users);
    }

    public function updateUserRole(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $validated = $request->validate(['role' => 'required|in:admin,doctor,patient']);
        
        $user->syncRoles([$validated['role']]);
        
        return response()->json(['message' => 'Role updated successfully', 'user' => $user]);
    }

    // Doctors Management
    public function createDoctor(Request $request)
    {
        $validated = $request->validate([
            'ime' => 'required|string',
            'prezime' => 'required|string',
            'email' => 'required|email|unique:doktori,email',
            'telefon' => 'required|string',
            'specijalnost' => 'required|string',
            'specijalnost_id' => 'required|exists:specijalnosti,id',
            'grad' => 'required|string',
            'lokacija' => 'required|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'slika_profila' => 'nullable|string',
            'klinika_id' => 'nullable|exists:klinike,id',
            'opis' => 'nullable|string',
            'prihvata_online' => 'boolean',
            'slot_trajanje_minuti' => 'integer|min:5',
        ]);

        $doktor = Doktor::create($validated);

        // Create user account
        $user = User::create([
            'name' => $validated['ime'] . ' ' . $validated['prezime'],
            'ime' => $validated['ime'],
            'prezime' => $validated['prezime'],
            'email' => $validated['email'],
            'password' => Hash::make('password123'), // Default password
        ]);
        $user->assignRole('doctor');

        $doktor->update(['user_id' => $user->id]);

        return response()->json(['message' => 'Doctor created successfully', 'doktor' => $doktor], 201);
    }

    public function updateDoktor(Request $request, $id)
    {
        $doktor = Doktor::findOrFail($id);
        
        // Handle specialty_ids separately for sync
        $specialtyIds = $request->input('specialty_ids');
        
        $doktor->update($request->only([
            'ime', 'prezime', 'email', 'telefon', 'specijalnost', 'specijalnost_id',
            'grad', 'lokacija', 'postanski_broj', 'mjesto', 'opstina', 'latitude', 'longitude', 'google_maps_link',
            'slika_profila', 'klinika_id', 'opis', 'prihvata_online', 'slot_trajanje_minuti', 'radno_vrijeme'
        ]));
        
        // Sync specialties if provided
        if ($specialtyIds !== null) {
            $doktor->specijalnosti()->sync($specialtyIds);
        }
        
        return response()->json(['message' => 'Doctor updated', 'doktor' => $doktor->fresh()->load('specijalnosti')]);
    }

    public function deleteDoktor($id)
    {
        $doktor = Doktor::findOrFail($id);
        $doktor->delete();
        return response()->json(['message' => 'Doctor deleted successfully']);
    }

    // Clinics Management
    public function createClinic(Request $request)
    {
        $validated = $request->validate([
            'naziv' => 'required|string',
            'opis' => 'nullable|string',
            'adresa' => 'required|string',
            'grad' => 'required|string',
            'telefon' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'contact_email' => 'nullable|email',
            'website' => 'nullable|url',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'google_maps_link' => 'nullable|url',
            'slike' => 'nullable|array',
            'radno_vrijeme' => 'nullable|array',
            'aktivan' => 'boolean',
        ]);

        // Create user account for clinic
        $user = \App\Models\User::create([
            'name' => $validated['naziv'],
            'email' => $validated['email'],
            'password' => bcrypt($validated['password']),
        ]);
        
        $user->assignRole('clinic');

        // Create clinic profile
        $clinicData = $validated;
        $clinicData['user_id'] = $user->id;
        unset($clinicData['password']);
        
        $klinika = Klinika::create($clinicData);
        
        return response()->json(['message' => 'Clinic created', 'klinika' => $klinika], 201);
    }

    public function updateClinic(Request $request, $id)
    {
        $klinika = Klinika::findOrFail($id);
        
        $validated = $request->validate([
            'naziv' => 'sometimes|string',
            'opis' => 'nullable|string',
            'adresa' => 'sometimes|string',
            'grad' => 'sometimes|string',
            'telefon' => 'sometimes|string',
            'email' => 'sometimes|email',
            'password' => 'nullable|string|min:8',
            'contact_email' => 'nullable|email',
            'website' => 'nullable|url',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'google_maps_link' => 'nullable|url',
            'slike' => 'nullable|array',
            'radno_vrijeme' => 'nullable|array',
            'aktivan' => 'sometimes|boolean',
        ]);

        // Update user email/password if changed
        if ($klinika->user_id && ($request->has('email') || $request->has('password'))) {
            $user = \App\Models\User::find($klinika->user_id);
            if ($user) {
                if ($request->has('email')) {
                    $user->email = $validated['email'];
                    unset($validated['email']); // Don't update email in klinike table
                }
                if ($request->has('password')) {
                    $user->password = bcrypt($validated['password']);
                    unset($validated['password']);
                }
                $user->save();
            }
        } else {
            // If there's no user_id but email is provided, remove it from validated data
            unset($validated['password']);
        }
        
        $klinika->update($validated);
        return response()->json(['message' => 'Clinic updated', 'klinika' => $klinika]);
    }

    public function deleteClinic($id)
    {
        Klinika::findOrFail($id)->delete();
        return response()->json(['message' => 'Clinic deleted']);
    }

    // Cities Management
    public function createCity(Request $request)
    {
        $validated = $request->validate([
            'naziv' => 'required|string',
            'opis' => 'required|string',
            'detaljni_opis' => 'required|string',
            'populacija' => 'nullable|string',
            'hitna_pomoc' => 'string',
            'kljucne_tacke' => 'nullable|array',
            'aktivan' => 'boolean',
        ]);

        $grad = Grad::create($validated);
        return response()->json(['message' => 'City created', 'grad' => $grad], 201);
    }

    public function updateCity(Request $request, $id)
    {
        $grad = Grad::findOrFail($id);
        $grad->update($request->all());
        return response()->json(['message' => 'City updated', 'grad' => $grad]);
    }

    public function deleteCity($id)
    {
        Grad::findOrFail($id)->delete();
        return response()->json(['message' => 'City deleted']);
    }

    // Specialties Management
    public function createSpecialty(Request $request)
    {
        $validated = $request->validate([
            'naziv' => 'required|string',
            'parent_id' => 'nullable|exists:specijalnosti,id',
            'opis' => 'nullable|string',
            'aktivan' => 'boolean',
        ]);

        $specijalnost = Specijalnost::create($validated);
        return response()->json(['message' => 'Specialty created', 'specijalnost' => $specijalnost], 201);
    }

    public function updateSpecialty(Request $request, $id)
    {
        $specijalnost = Specijalnost::findOrFail($id);
        $specijalnost->update($request->all());
        return response()->json(['message' => 'Specialty updated', 'specijalnost' => $specijalnost]);
    }

    public function deleteSpecialty($id)
    {
        Specijalnost::findOrFail($id)->delete();
        return response()->json(['message' => 'Specialty deleted']);
    }
}
