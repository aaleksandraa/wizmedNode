<?php

namespace Database\Seeders;

use App\Models\Specijalnost;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SpecialtiesSeeder extends Seeder
{
    public function run(): void
    {
        $specialties = [
            ['naziv' => 'Opća medicina', 'slug' => 'opca-medicina', 'opis' => 'Opća i porodična medicina'],
            ['naziv' => 'Stomatologija', 'slug' => 'stomatologija', 'opis' => 'Zubna medicina i oralna hirurgija'],
            ['naziv' => 'Kardiologija', 'slug' => 'kardiologija', 'opis' => 'Bolesti srca i krvnih sudova'],
            ['naziv' => 'Pedijatrija', 'slug' => 'pedijatrija', 'opis' => 'Zdravlje djece'],
            ['naziv' => 'Ginekologija', 'slug' => 'ginekologija', 'opis' => 'Ženska reproduktivna medicina'],
            ['naziv' => 'Ortopedija', 'slug' => 'ortopedija', 'opis' => 'Bolesti kostiju i zglobova'],
            ['naziv' => 'Dermatologija', 'slug' => 'dermatologija', 'opis' => 'Bolesti kože'],
            ['naziv' => 'Oftalmologija', 'slug' => 'oftalmologija', 'opis' => 'Bolesti oka'],
            ['naziv' => 'ORL', 'slug' => 'orl', 'opis' => 'Uho, grlo, nos'],
            ['naziv' => 'Neurologija', 'slug' => 'neurologija', 'opis' => 'Bolesti nervnog sistema'],
            ['naziv' => 'Psihijatrija', 'slug' => 'psihijatrija', 'opis' => 'Mentalno zdravlje'],
            ['naziv' => 'Interna medicina', 'slug' => 'interna-medicina', 'opis' => 'Unutrašnje bolesti'],
        ];

        foreach ($specialties as $specialty) {
            Specijalnost::create([
                ...$specialty,
                'aktivan' => true,
            ]);
        }
    }
}
