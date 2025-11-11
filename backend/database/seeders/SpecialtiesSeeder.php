<?php

namespace Database\Seeders;

use App\Models\Specijalnost;
use Illuminate\Database\Seeder;

class SpecialtiesSeeder extends Seeder
{
    public function run(): void
    {
        $specialties = [
            ['naziv' => 'Opća medicina', 'opis' => 'Opća i porodična medicina'],
            ['naziv' => 'Stomatologija', 'opis' => 'Zubna medicina i oralna hirurgija'],
            ['naziv' => 'Kardiologija', 'opis' => 'Bolesti srca i krvnih sudova'],
            ['naziv' => 'Pedijatrija', 'opis' => 'Zdravlje djece'],
            ['naziv' => 'Ginekologija', 'opis' => 'Ženska reproduktivna medicina'],
            ['naziv' => 'Ortopedija', 'opis' => 'Bolesti kostiju i zglobova'],
            ['naziv' => 'Dermatologija', 'opis' => 'Bolesti kože'],
            ['naziv' => 'Oftalmologija', 'opis' => 'Bolesti oka'],
            ['naziv' => 'ORL', 'opis' => 'Uho, grlo, nos'],
            ['naziv' => 'Neurologija', 'opis' => 'Bolesti nervnog sistema'],
            ['naziv' => 'Psihijatrija', 'opis' => 'Mentalno zdravlje'],
            ['naziv' => 'Interna medicina', 'opis' => 'Unutrašnje bolesti'],
        ];

        foreach ($specialties as $specialty) {
            Specijalnost::create([
                ...$specialty,
                'aktivan' => true,
            ]);
        }
    }
}
