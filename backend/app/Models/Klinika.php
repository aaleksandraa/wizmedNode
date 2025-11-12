<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Klinika extends Model
{
    use SoftDeletes;

    protected $table = 'klinike';

    protected $fillable = [
        'user_id',
        'naziv',
        'slug',
        'opis',
        'adresa',
        'postanski_broj',
        'mjesto',
        'opstina',
        'grad',
        'latitude',
        'longitude',
        'google_maps_link',
        'telefon',
        'email',
        'contact_email',
        'website',
        'slike',
        'radno_vrijeme',
        'aktivan',
    ];

    protected $casts = [
        'slike' => 'array',
        'radno_vrijeme' => 'array',
        'aktivan' => 'boolean',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function doktori()
    {
        return $this->hasMany(Doktor::class, 'klinika_id');
    }

    public function specijalnosti()
    {
        return $this->belongsToMany(Specijalnost::class, 'klinika_specijalnost');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('aktivan', true);
    }

    public function scopeByCity($query, $grad)
    {
        return $query->where('grad', $grad);
    }

    // Boot method for auto slug generation
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($klinika) {
            if (empty($klinika->slug)) {
                $klinika->slug = Str::slug($klinika->naziv);
                
                // Check if slug exists and make unique
                $count = static::whereRaw("slug RLIKE '^{$klinika->slug}(-[0-9]+)?$'")->count();
                if ($count > 0) {
                    $klinika->slug = "{$klinika->slug}-{$count}";
                }
            }
        });

        static::updating(function ($klinika) {
            if ($klinika->isDirty('naziv')) {
                $baseSlug = Str::slug($klinika->naziv);
                $count = static::whereRaw("slug RLIKE '^{$baseSlug}(-[0-9]+)?$'")
                    ->where('id', '!=', $klinika->id)
                    ->count();
                    
                $klinika->slug = $count > 0 ? "{$baseSlug}-{$count}" : $baseSlug;
            }
        });
    }
}
