<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Seed roles and permissions first
        $this->call(RolesAndPermissionsSeeder::class);

        // Create default admin user
        $admin = User::factory()->create([
            'name' => 'Admin User',
            'ime' => 'Admin',
            'prezime' => 'User',
            'email' => 'admin@medibih.ba',
        ]);
        $admin->assignRole('admin');

        // Create test patient
        $patient = User::factory()->create([
            'name' => 'Test Patient',
            'ime' => 'Test',
            'prezime' => 'Patient',
            'email' => 'patient@example.com',
        ]);
        $patient->assignRole('patient');

        // Seed master data
        $this->call([
            CitiesSeeder::class,
            SpecialtiesSeeder::class,
            ClinicsSeeder::class,
            DoctorsSeeder::class,
        ]);
    }
}
