<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Doktor extends Model
{
    use SoftDeletes;

    protected $table = 'doktori';

    protected $fillable = [
        'user_id',
        'specijalnost_id',
        'klinika_id',
        'ime',
        'prezime',
        'specijalnost',
        'grad',
        'lokacija',
        'postanski_broj',
        'mjesto',
        'opstina',
        'latitude',
        'longitude',
        'google_maps_link',
        'telefon',
        'email',
        'opis',
        'ocjena',
        'broj_ocjena',
        'slika_profila',
        'slug',
        'prihvata_online',
        'slot_trajanje_minuti',
        'radno_vrijeme',
        'pauze',
        'odmori',
    ];

    protected $casts = [
        'radno_vrijeme' => 'array',
        'pauze' => 'array',
        'odmori' => 'array',
        'prihvata_online' => 'boolean',
        'ocjena' => 'decimal:1',
        'broj_ocjena' => 'integer',
        'slot_trajanje_minuti' => 'integer',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    protected $appends = ['slika_url'];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function specijalnostModel()
    {
        return $this->belongsTo(Specijalnost::class, 'specijalnost_id');
    }

    public function specijalnosti()
    {
        return $this->belongsToMany(Specijalnost::class, 'doktor_specijalnost');
    }

    public function klinika()
    {
        return $this->belongsTo(Klinika::class);
    }

    public function usluge()
    {
        return $this->hasMany(Usluga::class, 'doktor_id');
    }

    public function termini()
    {
        return $this->hasMany(Termin::class, 'doktor_id');
    }

    public function ocjene()
    {
        return $this->hasMany(Ocjena::class, 'doktor_id');
    }

    public function recenzije()
    {
        return $this->morphMany(Recenzija::class, 'recenziran');
    }

    // Scopes
    public function scopeByCity($query, $grad)
    {
        return $query->where('grad', $grad);
    }

    public function scopeBySpecialty($query, $specijalnost)
    {
        return $query->where('specijalnost', $specijalnost);
    }

    public function scopeAcceptingOnline($query)
    {
        return $query->where('prihvata_online', true);
    }

    public function scopeTopRated($query, $minRating = 4.0)
    {
        return $query->where('ocjena', '>=', $minRating)
                     ->where('broj_ocjena', '>', 0);
    }

    public function scopeSearch($query, $search)
    {
        return $query->where(function($q) use ($search) {
            $q->where('ime', 'like', "%{$search}%")
              ->orWhere('prezime', 'like', "%{$search}%")
              ->orWhere('specijalnost', 'like', "%{$search}%")
              ->orWhere('grad', 'like', "%{$search}%");
        });
    }

    // Accessor for full name
    public function getFullNameAttribute()
    {
        return "Dr. {$this->ime} {$this->prezime}";
    }

    // Accessor for profile image URL
    public function getSlikaUrlAttribute()
    {
        if (!$this->slika_profila) {
            return null;
        }
        
        // If it's already a full URL, return as is
        if (filter_var($this->slika_profila, FILTER_VALIDATE_URL)) {
            return $this->slika_profila;
        }
        
        // Otherwise, construct the full URL
        return url('storage/' . $this->slika_profila);
    }

    // Boot method for auto slug generation
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($doktor) {
            if (empty($doktor->slug)) {
                $baseSlug = Str::slug("{$doktor->ime}-{$doktor->prezime}");
                $doktor->slug = $baseSlug;
                
                // Check if slug exists and make unique
                $count = static::whereRaw("slug RLIKE '^{$baseSlug}(-[0-9]+)?$'")->count();
                if ($count > 0) {
                    $doktor->slug = "{$baseSlug}-{$count}";
                }
            }
        });

        static::updating(function ($doktor) {
            if ($doktor->isDirty(['ime', 'prezime'])) {
                $baseSlug = Str::slug("{$doktor->ime}-{$doktor->prezime}");
                $count = static::whereRaw("slug RLIKE '^{$baseSlug}(-[0-9]+)?$'")
                    ->where('id', '!=', $doktor->id)
                    ->count();
                    
                $doktor->slug = $count > 0 ? "{$baseSlug}-{$count}" : $baseSlug;
            }
        });
    }
}
