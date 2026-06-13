<?php

namespace App\Observers;

use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Validation\ValidationException;

class StockMovementObserver
{
    /**
     * Block the movement before it is saved if it would push the
     * product's stock below zero.
     */
    public function creating(StockMovement $stockMovement): void
    {
        $this->guardAgainstNegativeStock($stockMovement);
    }

    public function updating(StockMovement $stockMovement): void
    {
        $this->guardAgainstNegativeStock($stockMovement, $stockMovement->id);
    }

    public function created(StockMovement $stockMovement): void
    {
        $this->recalculate($stockMovement->product_id);
    }

    public function updated(StockMovement $stockMovement): void
    {
        $this->recalculate($stockMovement->product_id);

        // If the movement was moved to another product, refresh the old one too.
        if ($stockMovement->wasChanged('product_id')) {
            $this->recalculate($stockMovement->getOriginal('product_id'));
        }
    }

    public function deleted(StockMovement $stockMovement): void
    {
        $this->recalculate($stockMovement->product_id);
    }

    public function restored(StockMovement $stockMovement): void
    {
        $this->recalculate($stockMovement->product_id);
    }

    /**
     * Throw a validation error if applying this movement would leave the
     * product with a negative stock (i.e. selling/removing more than available).
     *
     * @param  int|null  $ignoreMovementId  movement to exclude (its current row on update)
     */
    protected function guardAgainstNegativeStock(StockMovement $stockMovement, ?int $ignoreMovementId = null): void
    {
        // Only a stock-out can push the total below zero.
        if ($stockMovement->quantity >= 0) {
            return;
        }

        $currentStock = StockMovement::where('product_id', $stockMovement->product_id)
            ->when($ignoreMovementId, fn ($query, $id) => $query->whereKeyNot($id))
            ->sum('quantity');

        if ($currentStock + $stockMovement->quantity < 0) {
            throw ValidationException::withMessages([
                'quantity' => "Vous avez dépassé la limite du stock disponible ({$currentStock} en stock).",
            ]);
        }
    }

    /**
     * Recompute the product's current quantity from the sum of its movements.
     */
    protected function recalculate(?int $productId): void
    {
        if ($productId === null) {
            return;
        }

        Product::whereKey($productId)->update([
            'current_quantity' => StockMovement::where('product_id', $productId)->sum('quantity'),
        ]);
    }
}