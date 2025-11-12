<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'ime',
        'prezime',
        'telefon',
        'datum_rodjenja',
        'adresa',
        'grad',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'datum_rodjenja' => 'date',
        ];
    }

    // Relationships
    public function doktor()
    {
        return $this->hasOne(Doktor::class);
    }

    public function klinika()
    {
        return $this->hasOne(Klinika::class);
    }

    public function termini()
    {
        return $this->hasMany(Termin::class);
    }

    public function recenzije()
    {
        return $this->hasMany(Recenzija::class);
    }

    public function ocjene()
    {
        return $this->hasMany(Ocjena::class);
    }

    // Helper methods
    public function isAdmin()
    {
        return $this->hasRole('admin');
    }

    public function isDoctor()
    {
        return $this->hasRole('doctor');
    }

    public function isClinic()
    {
        return $this->hasRole('clinic');
    }

    public function isPatient()
    {
        return $this->hasRole('patient');
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->ime} {$this->prezime}") ?: $this->name;
    }
}
