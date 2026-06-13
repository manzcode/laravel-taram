<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Product;
use Illuminate\Database\Seeder;

class CustomerSeeder extends Seeder
{
    /**
     * Seed the customers table and link each one to random products.
     */
    public function run(): void
    {
        // Make sure there are products to link to.
        if (Product::count() === 0) {
            Product::factory()->count(10)->create();
        }

        Customer::factory()
            ->count(15)
            ->create()
            ->each(function (Customer $customer) {
                $productIds = Product::inRandomOrder()
                    ->limit(rand(1, 5))
                    ->pluck('id');

                $customer->products()->sync($productIds);
            });
    }
}
