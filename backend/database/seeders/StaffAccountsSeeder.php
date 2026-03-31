<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class StaffAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $roles = ['cashier', 'kitchen', 'bar', 'service', 'shisha'];
        foreach ($roles as $role) {
            $email = $role.'@luchi.test';
            User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => ucfirst($role),
                    'password' => Hash::make('Passw0rd!'),
                    'role' => $role,
                    'is_active' => true,
                ]
            );
        }
    }
}
