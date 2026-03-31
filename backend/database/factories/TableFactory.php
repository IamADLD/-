<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class TableFactory extends Factory
{
    public function definition(): array
    {
        return [
            'table_number' => (string) $this->faker->unique()->numberBetween(1, 99),
            'passcode' => (string) $this->faker->numberBetween(1000, 9999),
            'status' => 'available',
        ];
    }
}
