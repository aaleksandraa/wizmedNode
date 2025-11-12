<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\{Grad, Doktor, Klinika};

class CityController extends Controller
{
    public function index()
    {
        $cities = Grad::active()->orderBy('naziv')->get();
        
        // Add dynamic counts
        $cities->each(function ($city) {
            $city->broj_doktora = Doktor::where('grad', $city->naziv)->count();
            $city->broj_klinika = Klinika::where('grad', $city->naziv)->count();
        });
        
        return response()->json($cities);
    }

    public function show($slug)
    {
        $city = Grad::where('slug', $slug)->firstOrFail();
        
        // Add dynamic counts
        $city->broj_doktora = Doktor::where('grad', $city->naziv)->count();
        $city->broj_klinika = Klinika::where('grad', $city->naziv)->count();
        
        return response()->json($city);
    }
}
