<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ocjena;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function getDoctorReviews($doktorId)
    {
        $reviews = Ocjena::where('doktor_id', $doktorId)
            ->with('user:id,ime,prezime')
            ->recent(50)
            ->get();

        return response()->json($reviews);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'doktor_id' => 'required|exists:doktori,id',
            'ocjena' => 'required|integer|min:1|max:5',
            'komentar' => 'nullable|string|max:1000',
        ]);

        // Check if user already reviewed this doctor
        $existing = Ocjena::where('user_id', $user->id)
            ->where('doktor_id', $validated['doktor_id'])
            ->first();

        if ($existing) {
            return response()->json(['message' => 'Već ste ocijenili ovog doktora.'], 422);
        }

        $review = Ocjena::create([
            'user_id' => $user->id,
            'doktor_id' => $validated['doktor_id'],
            'ocjena' => $validated['ocjena'],
            'komentar' => $validated['komentar'],
        ]);

        return response()->json(['message' => 'Ocjena dodana', 'review' => $review], 201);
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();
        $review = Ocjena::findOrFail($id);

        if ($review->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'ocjena' => 'required|integer|min:1|max:5',
            'komentar' => 'nullable|string|max:1000',
        ]);

        $review->update($validated);

        return response()->json(['message' => 'Ocjena ažurirana', 'review' => $review]);
    }
}
