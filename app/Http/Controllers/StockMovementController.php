<?php

namespace App\Http\Controllers;

use App\Enums\StockReason;
use App\Http\Requests\StoreStockMovementRequest;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StockMovementController extends Controller
{
    /**
     * Display a listing of stock movements.
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
            'product_id' => 'nullable|integer|exists:products,id',
            'min_quantity' => 'nullable|integer',
            'max_quantity' => 'nullable|integer',
            'reason' => ['nullable', Rule::enum(StockReason::class)],
            'sort' => 'nullable|in:created_at,quantity',
            'direction' => 'nullable|in:asc,desc',
        ]);

        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';

        $movements = StockMovement::query()
            ->with('product:id,name,sku')
            ->when($filters['date_from'] ?? null, fn ($query, $date) => $query->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn ($query, $date) => $query->whereDate('created_at', '<=', $date))
            ->when($filters['product_id'] ?? null, fn ($query, $id) => $query->where('product_id', $id))
            ->when(isset($filters['min_quantity']), fn ($query) => $query->where('quantity', '>=', $filters['min_quantity']))
            ->when(isset($filters['max_quantity']), fn ($query) => $query->where('quantity', '<=', $filters['max_quantity']))
            ->when($filters['reason'] ?? null, fn ($query, $reason) => $query->where('reason', $reason))
            ->orderBy($sort, $direction)
            ->paginate(10)
            ->withQueryString();

        return inertia('stock-movements/index', [
            'movements' => $movements,
            'products' => Product::orderBy('name')->get(['id', 'name', 'sku', 'current_quantity']),
            'reasons' => collect(StockReason::cases())
                ->map(fn (StockReason $reason) => ['value' => $reason->value, 'label' => $reason->label()])
                ->values(),
            'filters' => [
                'date_from' => $filters['date_from'] ?? '',
                'date_to' => $filters['date_to'] ?? '',
                'product_id' => isset($filters['product_id']) ? (string) $filters['product_id'] : '',
                'min_quantity' => $filters['min_quantity'] ?? '',
                'max_quantity' => $filters['max_quantity'] ?? '',
                'reason' => $filters['reason'] ?? '',
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    /**
     * Store a newly created stock movement.
     * The product's current_quantity is recalculated automatically
     * by StockMovementObserver.
     */
    public function store(StoreStockMovementRequest $request)
    {
        StockMovement::create($request->validated());

        return redirect()->route('stock-movements.index');
    }

    /**
     * Remove the specified stock movement.
     */
    public function destroy(StockMovement $stockMovement)
    {
        $stockMovement->delete();

        return redirect()->route('stock-movements.index');
    }
}