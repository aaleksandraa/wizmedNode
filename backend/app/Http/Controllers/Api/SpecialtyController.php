<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Specijalnost;

class SpecialtyController extends Controller
{
    public function index()
    {
        $specialties = Specijalnost::active()
            ->with('children')
            ->topLevel()
            ->orderBy('naziv')
            ->get();
        return response()->json($specialties);
    }

    public function show($slug)
    {
        $specialty = Specijalnost::where('slug', $slug)
            ->with(['children', 'doktori', 'klinike'])
            ->firstOrFail();
        return response()->json($specialty);
    }
}
