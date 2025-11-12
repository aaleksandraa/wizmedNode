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
        try {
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
            
            // Encode to WebP
            $encoded = $img->toWebp(quality: 80);
            
            \Log::info('Image processed', [
                'original_size' => strlen($image->get()),
                'encoded_size' => strlen($encoded),
                'path' => $path
            ]);
            
            // Save to storage
            $saved = Storage::put($path, $encoded);
            
            \Log::info('Storage put result', [
                'saved' => $saved,
                'path' => $path,
                'exists_after' => Storage::exists($path)
            ]);

            // Verify file was saved
            if (!Storage::exists($path)) {
                return response()->json([
                    'message' => 'Failed to save image',
                    'error' => 'File not found after upload'
                ], 500);
            }

            // Generate full URL
            $url = asset(Storage::url($path));

            \Log::info('Image uploaded successfully', [
                'path' => $path,
                'url' => $url,
                'folder' => $folder
            ]);

            return response()->json([
                'message' => 'Image uploaded successfully',
                'url' => $url,
                'path' => $path,
            ]);
        } catch (\Exception $e) {
            \Log::error('Image upload failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'message' => 'Image upload failed',
                'error' => $e->getMessage()
            ], 500);
        }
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
