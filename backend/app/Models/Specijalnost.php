<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Specijalnost extends Model
{
    protected $table = 'specijalnosti';

    protected $fillable = [
        'naziv',
        'slug',
        'parent_id',
        'opis',
        'aktivan',
    ];

    protected $casts = [
        'aktivan' => 'boolean',
    ];

    // Relationships
    public function parent()
    {
        return $this->belongsTo(Specijalnost::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Specijalnost::class, 'parent_id');
    }

    public function doktori()
    {
        return $this->belongsToMany(Doktor::class, 'doktor_specijalnost');
    }

    public function klinike()
    {
        return $this->belongsToMany(Klinika::class, 'klinika_specijalnost');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('aktivan', true);
    }

    public function scopeTopLevel($query)
    {
        return $query->whereNull('parent_id');
    }

    // Boot method for auto slug generation
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($specijalnost) {
            if (empty($specijalnost->slug)) {
                $specijalnost->slug = Str::slug($specijalnost->naziv);
            }
        });

        static::updating(function ($specijalnost) {
            if ($specijalnost->isDirty('naziv')) {
                $specijalnost->slug = Str::slug($specijalnost->naziv);
            }
        });
    }
}
