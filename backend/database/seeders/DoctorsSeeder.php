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
                'slika_profila' => 'https://ui-avatars.com/api/?name=Amir+Hodzic&size=200&background=667eea&color=fff',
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
                'slika_profila' => 'https://ui-avatars.com/api/?name=Amina+Softic&size=200&background=764ba2&color=fff',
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
                'slika_profila' => 'https://ui-avatars.com/api/?name=Emir+Dzeko&size=200&background=10b981&color=fff',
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
                'slika_profila' => 'https://ui-avatars.com/api/?name=Selma+Softic&size=200&background=f59e0b&color=fff',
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
            $doctor = Doktor::create([
                ...$doctorData,
                'user_id' => $user->id,
                'radno_vrijeme' => [
                    'ponedjeljak' => ['closed' => false, 'open' => '08:00', 'close' => '16:00'],
                    'utorak' => ['closed' => false, 'open' => '08:00', 'close' => '16:00'],
                    'srijeda' => ['closed' => false, 'open' => '08:00', 'close' => '16:00'],
                    'četvrtak' => ['closed' => false, 'open' => '08:00', 'close' => '16:00'],
                    'petak' => ['closed' => false, 'open' => '08:00', 'close' => '14:00'],
                    'subota' => ['closed' => true, 'open' => '08:00', 'close' => '16:00'],
                    'nedjelja' => ['closed' => true, 'open' => '08:00', 'close' => '16:00'],
                ],
            ]);

            // Attach specialty to doctor via pivot table
            if ($doctor->specijalnost_id) {
                $doctor->specijalnosti()->attach($doctor->specijalnost_id);
            }
        }
    }
}
