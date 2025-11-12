<?php

namespace Database\Seeders;

use App\Models\Grad;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CitiesSeeder extends Seeder
{
    public function run(): void
    {
        $cities = [
            [
                'naziv' => 'Sarajevo',
                'slug' => 'sarajevo',
                'opis' => 'Glavni grad Bosne i Hercegovine',
                'detaljni_opis' => 'Sarajevo je glavni i najveći grad Bosne i Hercegovine sa preko 400.000 stanovnika.',
                'populacija' => '400,000+',
                'broj_bolnica' => 5,
                'broj_doktora' => 150,
                'broj_klinika' => 30,
                'hitna_pomoc' => '124',
                'kljucne_tacke' => ['KCUS', 'Klinika Podhrastovi', 'Dom zdravlja Centar'],
                'aktivan' => true,
            ],
            [
                'naziv' => 'Banja Luka',
                'slug' => 'banja-luka',
                'opis' => 'Glavni grad Republike Srpske',
                'detaljni_opis' => 'Banja Luka je drugi po veličini grad u BiH.',
                'populacija' => '200,000+',
                'broj_bolnica' => 3,
                'broj_doktora' => 80,
                'broj_klinika' => 20,
                'hitna_pomoc' => '124',
                'kljucne_tacke' => ['UKC RS', 'Dom zdravlja Banja Luka'],
                'aktivan' => true,
            ],
            [
                'naziv' => 'Tuzla',
                'slug' => 'tuzla',
                'opis' => 'Industrijski i univerzitetski grad',
                'detaljni_opis' => 'Tuzla je treći po veličini grad u BiH.',
                'populacija' => '120,000+',
                'broj_bolnica' => 2,
                'broj_doktora' => 50,
                'broj_klinika' => 15,
                'hitna_pomoc' => '124',
                'kljucne_tacke' => ['UKC Tuzla'],
                'aktivan' => true,
            ],
            [
                'naziv' => 'Zenica',
                'slug' => 'zenica',
                'opis' => 'Grad čelika',
                'detaljni_opis' => 'Zenica je četvrti po veličini grad u BiH.',
                'populacija' => '110,000+',
                'broj_bolnica' => 2,
                'broj_doktora' => 45,
                'broj_klinika' => 12,
                'hitna_pomoc' => '124',
                'kljucne_tacke' => ['Kantonalna bolnica Zenica'],
                'aktivan' => true,
            ],
            [
                'naziv' => 'Mostar',
                'slug' => 'mostar',
                'opis' => 'Grad na Neretvi',
                'detaljni_opis' => 'Mostar je glavni grad Hercegovine.',
                'populacija' => '105,000+',
                'broj_bolnica' => 1,
                'broj_doktora' => 40,
                'broj_klinika' => 10,
                'hitna_pomoc' => '124',
                'kljucne_tacke' => ['UKC Mostar'],
                'aktivan' => true,
            ],
        ];

        foreach ($cities as $city) {
            Grad::create($city);
        }
    }
}
