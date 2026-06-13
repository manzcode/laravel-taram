<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCustomerRequest;
use App\Http\Requests\UpdateCustomerRequest;
use App\Models\Customer;
use App\Models\Product;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $filters = $request->validate([
            'name' => 'nullable|string|max:255',
            'email' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:255',
            'sort' => 'nullable|in:name,email,created_at',
            'direction' => 'nullable|in:asc,desc',
        ]);

        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';

        $customers = Customer::query()
            ->withCount('products')
            ->when($filters['name'] ?? null, fn ($query, $name) => $query->where('name', 'like', "%{$name}%"))
            ->when($filters['email'] ?? null, fn ($query, $email) => $query->where('email', 'like', "%{$email}%"))
            ->when($filters['address'] ?? null, fn ($query, $address) => $query->where('address', 'like', "%{$address}%"))
            ->orderBy($sort, $direction)
            ->paginate(10)
            ->withQueryString();

        return inertia('customers/index', [
            'customers' => $customers,
            'filters' => [
                'name' => $filters['name'] ?? '',
                'email' => $filters['email'] ?? '',
                'address' => $filters['address'] ?? '',
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return inertia('customers/create', [
            'products' => Product::orderBy('name')->get(['id', 'name', 'sku']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCustomerRequest $request)
    {
        $data = $request->validated();

        $customer = Customer::create($data);
        $customer->products()->sync($data['product_ids']);

        return redirect()->route('customers.index');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Customer $customer)
    {
        return inertia('customers/edit', [
            'customer' => $customer->load('products:id'),
            'products' => Product::orderBy('name')->get(['id', 'name', 'sku']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCustomerRequest $request, Customer $customer)
    {
        $data = $request->validated();

        $customer->update($data);
        $customer->products()->sync($data['product_ids']);

        return redirect()->route('customers.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Customer $customer)
    {
        $customer->delete();

        return redirect()->route('customers.index');
    }
}