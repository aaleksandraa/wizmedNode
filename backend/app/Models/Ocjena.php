<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ocjena extends Model
{
    protected $table = 'ocjene';

    protected $fillable = [
        'user_id',
        'doktor_id',
        'ocjena',
        'komentar',
    ];

    protected $casts = [
        'ocjena' => 'integer',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function doktor()
    {
        return $this->belongsTo(Doktor::class);
    }

    // Scopes
    public function scopeByDoctor($query, $doktorId)
    {
        return $query->where('doktor_id', $doktorId);
    }

    public function scopeRecent($query, $limit = 10)
    {
        return $query->orderBy('created_at', 'desc')->limit($limit);
    }

    // Boot method for automatic rating calculation
    protected static function boot()
    {
        parent::boot();

        static::created(function ($ocjena) {
            $ocjena->updateDoctorRating();
        });

        static::updated(function ($ocjena) {
            $ocjena->updateDoctorRating();
        });

        static::deleted(function ($ocjena) {
            $ocjena->updateDoctorRating();
        });
    }

    // Update doctor rating and count
    protected function updateDoctorRating()
    {
        $doktor = $this->doktor;
        
        if ($doktor) {
            $stats = Ocjena::where('doktor_id', $doktor->id)
                ->selectRaw('AVG(ocjena) as average, COUNT(*) as total')
                ->first();
            
            $doktor->update([
                'ocjena' => round($stats->average, 1),
                'broj_ocjena' => $stats->total,
            ]);
        }
    }
}
