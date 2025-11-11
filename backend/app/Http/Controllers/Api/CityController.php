<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grad;

class CityController extends Controller
{
    public function index()
    {
        $cities = Grad::active()->orderBy('naziv')->get();
        return response()->json($cities);
    }

    public function show($slug)
    {
        $city = Grad::where('slug', $slug)->firstOrFail();
        return response()->json($city);
    }
}
