<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create roles
        $adminRole = Role::create(['name' => 'admin']);
        $doctorRole = Role::create(['name' => 'doctor']);
        $clinicRole = Role::create(['name' => 'clinic']);
        $patientRole = Role::create(['name' => 'patient']);

        // Create permissions
        Permission::create(['name' => 'manage users']);
        Permission::create(['name' => 'manage doctors']);
        Permission::create(['name' => 'manage clinics']);
        Permission::create(['name' => 'manage cities']);
        Permission::create(['name' => 'manage specialties']);
        Permission::create(['name' => 'view appointments']);
        Permission::create(['name' => 'create appointments']);
        Permission::create(['name' => 'update appointments']);
        Permission::create(['name' => 'delete appointments']);
        Permission::create(['name' => 'manage own profile']);
        Permission::create(['name' => 'manage clinic profile']);

        // Assign permissions to roles
        $adminRole->givePermissionTo(Permission::all());
        
        $doctorRole->givePermissionTo([
            'view appointments',
            'create appointments',
            'update appointments',
            'manage own profile',
        ]);
        
        $clinicRole->givePermissionTo([
            'view appointments',
            'create appointments',
            'update appointments',
            'manage clinic profile',
        ]);
        
        $patientRole->givePermissionTo([
            'view appointments',
            'create appointments',
            'update appointments',
            'manage own profile',
        ]);
    }
}
