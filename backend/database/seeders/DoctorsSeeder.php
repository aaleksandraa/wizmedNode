<?php

namespace Database\Seeders;

use App\Models\{Doktor, User};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DoctorsSeeder extends Seeder
{
    public function run(): void
    {
        $doctors = [
            [
                'ime' => 'Amir',
                'prezime' => 'Hodžić',
                'slug' => 'amir-hodzic',
                'email' => 'amir.hodzic@example.com',
                'telefon' => '+387 61 123 456',
                'specijalnost' => 'Kardiologija',
                'specijalnost_id' => 3,
                'grad' => 'Sarajevo',
                'lokacija' => 'Alipašina 32',
                'opis' => 'Iskusni kardiolog sa 15 godina prakse.',
                'ocjena' => 4.8,
                'broj_ocjena' => 45,
                'prihvata_online' => true,
                'slot_trajanje_minuti' => 30,
            ],
            [
                'ime' => 'Amina',
                'prezime' => 'Softić',
                'slug' => 'amina-softic',
                'email' => 'amina.softic@example.com',
                'telefon' => '+387 61 234 567',
                'specijalnost' => 'Pedijatrija',
                'specijalnost_id' => 4,
                'grad' => 'Sarajevo',
                'lokacija' => 'Zmaja od Bosne 8',
                'opis' => 'Specijalistkinja za zdravlje djece.',
                'ocjena' => 4.9,
                'broj_ocjena' => 62,
                'prihvata_online' => true,
                'slot_trajanje_minuti' => 30,
            ],
            [
                'ime' => 'Emir',
                'prezime' => 'Džeko',
                'slug' => 'emir-dzeko',
                'email' => 'emir.dzeko@example.com',
                'telefon' => '+387 61 345 678',
                'specijalnost' => 'Stomatologija',
                'specijalnost_id' => 2,
                'grad' => 'Banja Luka',
                'lokacija' => 'Kralja Petra 15',
                'opis' => 'Stomatolog sa međunarodnim iskustvom.',
                'ocjena' => 4.7,
                'broj_ocjena' => 38,
                'prihvata_online' => true,
                'slot_trajanje_minuti' => 45,
            ],
            [
                'ime' => 'Selma',
                'prezime' => 'Softić',
                'slug' => 'selma-softic',
                'email' => 'selma.softic@example.com',
                'telefon' => '+387 61 456 789',
                'specijalnost' => 'Ginekologija',
                'specijalnost_id' => 5,
                'grad' => 'Tuzla',
                'lokacija' => 'Bratstva i jedinstva 1',
                'opis' => 'Ginekološka ambulanta Selma.',
                'ocjena' => 4.9,
                'broj_ocjena' => 51,
                'prihvata_online' => true,
                'slot_trajanje_minuti' => 30,
            ],
        ];

        foreach ($doctors as $doctorData) {
            // Create user account
            $user = User::create([
                'name' => $doctorData['ime'] . ' ' . $doctorData['prezime'],
                'ime' => $doctorData['ime'],
                'prezime' => $doctorData['prezime'],
                'email' => $doctorData['email'],
                'password' => Hash::make('password'),
            ]);
            $user->assignRole('doctor');

            // Create doctor profile
            Doktor::create([
                ...$doctorData,
                'user_id' => $user->id,
                'radno_vrijeme' => [
                    'monday' => ['radi' => true, 'od' => '08:00', 'do' => '16:00'],
                    'tuesday' => ['radi' => true, 'od' => '08:00', 'do' => '16:00'],
                    'wednesday' => ['radi' => true, 'od' => '08:00', 'do' => '16:00'],
                    'thursday' => ['radi' => true, 'od' => '08:00', 'do' => '16:00'],
                    'friday' => ['radi' => true, 'od' => '08:00', 'do' => '14:00'],
                    'saturday' => ['radi' => false],
                    'sunday' => ['radi' => false],
                ],
            ]);
        }
    }
}
