<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Klinika;
use Illuminate\Http\Request;

class ClinicController extends Controller
{
    public function index(Request $request)
    {
        $query = Klinika::active()->with('doktori');

        if ($request->has('grad')) {
            $query->byCity($request->grad);
        }

        if ($request->has('search')) {
            $query->where('naziv', 'like', '%'.$request->search.'%');
        }

        return response()->json($query->paginate(15));
    }

    public function show($slug)
    {
        $clinic = Klinika::where('slug', $slug)
            ->with('doktori')
            ->firstOrFail();
        return response()->json($clinic);
    }
}
