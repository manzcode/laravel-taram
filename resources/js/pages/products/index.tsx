import Heading from '@/components/heading';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Paginated, type Product } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ChevronsUpDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Products', href: '/products' }];

type SortColumn = 'name' | 'price' | 'current_quantity' | 'created_at';
type Direction = 'asc' | 'desc';

interface Filters {
    search: string;
    min_price: string;
    max_price: string;
    sort: SortColumn;
    direction: Direction;
}

interface ProductsIndexProps {
    products: Paginated<Product>;
    filters: Filters;
}

export default function ProductsIndex({ products, filters }: ProductsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [minPrice, setMinPrice] = useState(filters.min_price);
    const [maxPrice, setMaxPrice] = useState(filters.max_price);
    const isFirstRender = useRef(true);

    // Build the query and reload, keeping scroll/state. Always sends the current sort.
    const reload = (overrides: Partial<Filters> = {}) => {
        const query = {
            search,
            min_price: minPrice,
            max_price: maxPrice,
            sort: filters.sort,
            direction: filters.direction,
            ...overrides,
        };

        // Drop empty values so the URL stays clean.
        const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== '' && value !== null));

        router.get(route('products.index'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // Debounce the text/price filters.
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timeout = setTimeout(() => reload(), 300);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, minPrice, maxPrice]);

    const sortBy = (column: SortColumn) => {
        const direction: Direction = filters.sort === column && filters.direction === 'asc' ? 'desc' : 'asc';
        reload({ sort: column, direction });
    };

    const clearFilters = () => {
        setSearch('');
        setMinPrice('');
        setMaxPrice('');
        router.get(route('products.index'), {}, { preserveScroll: true, replace: true });
    };

    const SortIcon = ({ column }: { column: SortColumn }) => {
        if (filters.sort !== column) {
            return <ChevronsUpDown className="text-muted-foreground/50 h-3.5 w-3.5" />;
        }
        return filters.direction === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />;
    };

    const SortableHeader = ({ column, label, className = '' }: { column: SortColumn; label: string; className?: string }) => (
        <th className={`px-4 py-3 font-medium ${className}`}>
            <button type="button" onClick={() => sortBy(column)} className="hover:text-foreground inline-flex items-center gap-1">
                {label}
                <SortIcon column={column} />
            </button>
        </th>
    );

    const destroy = (product: Product) => {
        if (confirm(`Delete "${product.name}"? This cannot be undone.`)) {
            router.delete(route('products.destroy', product.id), { preserveScroll: true });
        }
    };

    const hasFilters = search !== '' || minPrice !== '' || maxPrice !== '';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />
            <div className="px-4 py-6">
                <div className="mb-6 flex items-center justify-between">
                    <Heading title="Products" description="Manage your product catalog" />
                    <Button asChild>
                        <Link href={route('products.create')}>
                            <Plus className="h-4 w-4" />
                            New product
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <div className="mb-4 flex flex-wrap items-end gap-3">
                    <div className="grid gap-1">
                        <label htmlFor="search" className="text-muted-foreground text-xs">
                            Search by name
                        </label>
                        <Input
                            id="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Product name…"
                            className="w-56"
                        />
                    </div>
                    <div className="grid gap-1">
                        <label htmlFor="min_price" className="text-muted-foreground text-xs">
                            Min price
                        </label>
                        <Input
                            id="min_price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            placeholder="0"
                            className="w-28"
                        />
                    </div>
                    <div className="grid gap-1">
                        <label htmlFor="max_price" className="text-muted-foreground text-xs">
                            Max price
                        </label>
                        <Input
                            id="max_price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            placeholder="∞"
                            className="w-28"
                        />
                    </div>
                    {hasFilters && (
                        <Button variant="ghost" onClick={clearFilters}>
                            Clear
                        </Button>
                    )}
                </div>

                <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <SortableHeader column="name" label="Name" />
                                <th className="px-4 py-3 font-medium">SKU</th>
                                <SortableHeader column="price" label="Price" />
                                <SortableHeader column="current_quantity" label="Stock" />
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 text-right font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        No products match your filters.
                                    </td>
                                </tr>
                            )}
                            {products.data.map((product) => (
                                <tr key={product.id} className="border-sidebar-border/70 dark:border-sidebar-border border-t">
                                    <td className="px-4 py-3">{product.name}</td>
                                    <td className="text-muted-foreground px-4 py-3">{product.sku}</td>
                                    <td className="px-4 py-3">{Number(product.price).toFixed(2)}</td>
                                    <td className="px-4 py-3">
                                        <span className={product.current_quantity <= 0 ? 'font-medium text-red-600' : ''}>
                                            {product.current_quantity}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge variant={product.is_active ? 'default' : 'secondary'}>
                                            {product.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button variant="ghost" size="icon" asChild>
                                                <Link href={route('products.edit', product.id)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => destroy(product)}>
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={products.links} from={products.from} to={products.to} total={products.total} />
            </div>
        </AppLayout>
    );
}
