<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Table;
use App\Models\Menu;
use App\Models\Item;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        if (! User::where('email', 'owner@luchi.test')->exists()) {
            User::create([
                'name' => 'Luchi Owner',
                'email' => 'owner@luchi.test',
                'password' => Hash::make('password123'),
                'role' => 'owner',
                'is_active' => true,
            ]);
        }

        if (! Table::exists()) {
            Table::create(['table_number' => '1', 'passcode' => '1111']);
            Table::create(['table_number' => '2', 'passcode' => '2222']);
        }

        if (! Menu::exists()) {
            $food = Menu::create(['name' => 'مأكولات', 'slug' => 'food', 'order' => 1, 'section' => 'kitchen']);
            $drink = Menu::create(['name' => 'مشروبات', 'slug' => 'drinks', 'order' => 2, 'section' => 'bar']);

            Item::create([
                'menu_id' => $food->id,
                'name' => 'برجر لوتشي',
                'description' => 'لحم أنجوس، جبنة شيدر، صوص خاص',
                'price' => 55,
            ]);
            Item::create([
                'menu_id' => $drink->id,
                'name' => 'قهوة مختصة',
                'description' => 'تحميص محلي، استخلاص على البار',
                'price' => 18,
                'tag' => 'dine_out',
            ]);
        }
    }
}
