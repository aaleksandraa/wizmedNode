<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Intervention\Image\Laravel\Facades\Image;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
            'folder' => 'required|in:doctors,clinics,cities',
        ]);

        $folder = $request->folder;
        $image = $request->file('image');
        
        // Generate unique filename
        $filename = time() . '_' . uniqid() . '.webp';
        $path = "public/{$folder}/{$filename}";

        // Optimize and convert to webp
        $img = Image::read($image);
        $img->scale(width: 800);
        $encoded = $img->toWebp(quality: 80);
        
        Storage::put($path, $encoded);

        $url = Storage::url($path);

        return response()->json([
            'message' => 'Image uploaded successfully',
            'url' => $url,
            'path' => $path,
        ]);
    }

    public function deleteImage(Request $request)
    {
        $request->validate([
            'path' => 'required|string',
        ]);

        if (Storage::exists($request->path)) {
            Storage::delete($request->path);
            return response()->json(['message' => 'Image deleted']);
        }

        return response()->json(['message' => 'Image not found'], 404);
    }
}
