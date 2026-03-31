<?php

namespace Database\Factories;

use App\Models\Menu;
use Illuminate\Database\Eloquent\Factories\Factory;

class ItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'menu_id' => Menu::factory(),
            'name' => $this->faker->words(2, true),
            'description' => $this->faker->sentence(6),
            'ingredients' => $this->faker->words(4, true),
            'price' => $this->faker->randomFloat(2, 5, 100),
            'is_active' => true,
            'tag' => 'dine_in',
            'order' => 0,
        ];
    }
}
