<?php

namespace Database\Factories;

use App\Enums\StockReason;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\StockMovement>
 */
class StockMovementFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'quantity' => fake()->numberBetween(-20, 50),
            'reason' => fake()->randomElement(StockReason::cases()),
            'note' => fake()->optional()->sentence(),
        ];
    }
}