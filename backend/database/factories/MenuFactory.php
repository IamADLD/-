<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class MenuFactory extends Factory
{
    public function definition(): array
    {
        $name = $this->faker->unique()->word();
        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.$this->faker->unique()->randomNumber(4),
            'order' => $this->faker->numberBetween(0, 10),
            'is_active' => true,
            'section' => $this->faker->randomElement(['kitchen', 'bar']),
        ];
    }
}
