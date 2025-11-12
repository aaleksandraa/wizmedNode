<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', function () {
    return view('welcome');
});

// Serve storage files
Route::get('/storage/{folder}/{filename}', function ($folder, $filename) {
    $path = "public/{$folder}/{$filename}";
    
    if (!Storage::exists($path)) {
        abort(404);
    }
    
    $file = Storage::get($path);
    $mimeType = Storage::mimeType($path);
    
    return response($file, 200)->header('Content-Type', $mimeType);
})->where('folder', 'doctors|clinics|cities')->where('filename', '.*');
