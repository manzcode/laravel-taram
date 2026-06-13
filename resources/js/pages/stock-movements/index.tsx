import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import Pagination from '@/components/pagination';
import ProductCombobox from '@/components/product-combobox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Paginated, type Product, type ReasonOption, type StockMovement } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ChevronsUpDown, LoaderCircle, Trash2 } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Stock movements', href: '/stock-movements' }];

const ALL = 'all';

type SortColumn = 'created_at' | 'quantity';
type Direction = 'asc' | 'desc';

interface Filters {
    date_from: string;
    date_to: string;
    product_id: string;
    min_quantity: string;
    max_quantity: string;
    reason: string;
    sort: SortColumn;
    direction: Direction;
}

interface StockMovementsIndexProps {
    movements: Paginated<StockMovement>;
    products: Product[];
    reasons: ReasonOption[];
    filters: Filters;
}

interface MovementForm {
    product_id: string;
    quantity: string;
    reason: string;
    note: string;
    [key: string]: string;
}

function validate(data: MovementForm): Partial<Record<keyof MovementForm, string>> {
    const errors: Partial<Record<keyof MovementForm, string>> = {};

    if (!data.product_id) {
        errors.product_id = 'Please select a product.';
    }

    if (data.quantity === '') {
        errors.quantity = 'The quantity field is required.';
    } else if (!Number.isInteger(Number(data.quantity))) {
        errors.quantity = 'The quantity must be a whole number.';
    } else if (Number(data.quantity) === 0) {
        errors.quantity = 'The quantity cannot be zero.';
    }

    if (!data.reason) {
        errors.reason = 'Please select a reason.';
    }

    return errors;
}

export default function StockMovementsIndex({ movements, products, reasons, filters }: StockMovementsIndexProps) {
    const { data, setData, post, processing, errors, reset } = useForm<MovementForm>({
        product_id: '',
        quantity: '',
        reason: '',
        note: '',
    });
    const [clientErrors, setClientErrors] = useState<Partial<Record<keyof MovementForm, string>>>({});

    const errorFor = (field: keyof MovementForm) => errors[field] ?? clientErrors[field];

    const reasonLabel = (value: string) => reasons.find((r) => r.value === value)?.label ?? value;

    // ----- Filters -----
    const [dateFrom, setDateFrom] = useState(filters.date_from);
    const [dateTo, setDateTo] = useState(filters.date_to);
    const [productId, setProductId] = useState(filters.product_id);
    const [reason, setReason] = useState(filters.reason || ALL);
    const [minQty, setMinQty] = useState(filters.min_quantity);
    const [maxQty, setMaxQty] = useState(filters.max_quantity);
    const isFirstRender = useRef(true);

    const reload = (overrides: Record<string, string> = {}) => {
        const query: Record<string, string> = {
            date_from: dateFrom,
            date_to: dateTo,
            product_id: productId,
            reason,
            min_quantity: minQty,
            max_quantity: maxQty,
            sort: filters.sort,
            direction: filters.direction,
            ...overrides,
        };
        const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== '' && value !== ALL));

        router.get(route('stock-movements.index'), params, { preserveState: true, preserveScroll: true, replace: true });
    };

    // Debounce the free-text/number filters.
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timeout = setTimeout(() => reload(), 300);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dateFrom, dateTo, minQty, maxQty]);

    const sortBy = (column: SortColumn) => {
        const direction: Direction = filters.sort === column && filters.direction === 'asc' ? 'desc' : 'asc';
        reload({ sort: column, direction });
    };

    const clearFilters = () => {
        setDateFrom('');
        setDateTo('');
        setProductId('');
        setReason(ALL);
        setMinQty('');
        setMaxQty('');
        router.get(route('stock-movements.index'), {}, { preserveScroll: true, replace: true });
    };

    const hasFilters = dateFrom !== '' || dateTo !== '' || productId !== '' || reason !== ALL || minQty !== '' || maxQty !== '';

    const SortIcon = ({ column }: { column: SortColumn }) => {
        if (filters.sort !== column) {
            return <ChevronsUpDown className="text-muted-foreground/50 h-3.5 w-3.5" />;
        }
        return filters.direction === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />;
    };

    const SortableHeader = ({ column, label }: { column: SortColumn; label: string }) => (
        <th className="px-4 py-3 font-medium">
            <button type="button" onClick={() => sortBy(column)} className="hover:text-foreground inline-flex items-center gap-1">
                {label}
                <SortIcon column={column} />
            </button>
        </th>
    );

    // ----- Create form -----
    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        const validationErrors = validate(data);
        setClientErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        post(route('stock-movements.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const destroy = (movement: StockMovement) => {
        if (confirm('Delete this stock movement? The product stock will be recalculated.')) {
            router.delete(route('stock-movements.destroy', movement.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Stock movements" />
            <div className="px-4 py-6">
                <Heading title="Stock movements" description="Record stock in/out. Product quantities update automatically." />

                <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
                    {/* Add movement form */}
                    <form onSubmit={submit} className="border-sidebar-border/70 dark:border-sidebar-border h-fit space-y-4 rounded-xl border p-4">
                        <div className="grid gap-2">
                            <Label htmlFor="product_id">Product</Label>
                            <Select value={data.product_id} onValueChange={(value) => setData('product_id', value)}>
                                <SelectTrigger id="product_id">
                                    <SelectValue placeholder="Select a product" />
                                </SelectTrigger>
                                <SelectContent>
                                    {products.map((product) => (
                                        <SelectItem key={product.id} value={String(product.id)}>
                                            {product.name} ({product.current_quantity})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errorFor('product_id')} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="quantity">Quantity</Label>
                            <Input
                                id="quantity"
                                type="number"
                                step="1"
                                value={data.quantity}
                                onChange={(e) => setData('quantity', e.target.value)}
                                placeholder="e.g. 10 (in) or -5 (out)"
                            />
                            <p className="text-muted-foreground text-xs">Use a negative number for stock leaving.</p>
                            <InputError message={errorFor('quantity')} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="reason">Reason</Label>
                            <Select value={data.reason} onValueChange={(value) => setData('reason', value)}>
                                <SelectTrigger id="reason">
                                    <SelectValue placeholder="Select a reason" />
                                </SelectTrigger>
                                <SelectContent>
                                    {reasons.map((r) => (
                                        <SelectItem key={r.value} value={r.value}>
                                            {r.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errorFor('reason')} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="note">Note</Label>
                            <textarea
                                id="note"
                                value={data.note}
                                onChange={(e) => setData('note', e.target.value)}
                                rows={3}
                                placeholder="Optional note"
                                className="border-input placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:ring-1 focus-visible:outline-none"
                            />
                            <InputError message={errorFor('note')} />
                        </div>

                        <Button type="submit" disabled={processing} className="w-full">
                            {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            Record movement
                        </Button>
                    </form>

                    {/* Movements list */}
                    <div>
                        {/* Filters */}
                        <div className="mb-4 flex flex-wrap items-end gap-3">
                            <div className="grid gap-1">
                                <label htmlFor="f-date-from" className="text-muted-foreground text-xs">
                                    From
                                </label>
                                <Input id="f-date-from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" />
                            </div>
                            <div className="grid gap-1">
                                <label htmlFor="f-date-to" className="text-muted-foreground text-xs">
                                    To
                                </label>
                                <Input id="f-date-to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" />
                            </div>
                            <div className="grid gap-1">
                                <label className="text-muted-foreground text-xs">Product</label>
                                <ProductCombobox
                                    products={products}
                                    value={productId}
                                    onChange={(value) => {
                                        setProductId(value);
                                        reload({ product_id: value });
                                    }}
                                    className="w-56"
                                />
                            </div>
                            <div className="grid gap-1">
                                <label className="text-muted-foreground text-xs">Reason</label>
                                <Select
                                    value={reason}
                                    onValueChange={(value) => {
                                        setReason(value);
                                        reload({ reason: value });
                                    }}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={ALL}>All reasons</SelectItem>
                                        {reasons.map((r) => (
                                            <SelectItem key={r.value} value={r.value}>
                                                {r.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-1">
                                <label htmlFor="f-min" className="text-muted-foreground text-xs">
                                    Min qty
                                </label>
                                <Input id="f-min" type="number" value={minQty} onChange={(e) => setMinQty(e.target.value)} className="w-24" />
                            </div>
                            <div className="grid gap-1">
                                <label htmlFor="f-max" className="text-muted-foreground text-xs">
                                    Max qty
                                </label>
                                <Input id="f-max" type="number" value={maxQty} onChange={(e) => setMaxQty(e.target.value)} className="w-24" />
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
                                        <SortableHeader column="created_at" label="Date" />
                                        <th className="px-4 py-3 font-medium">Product</th>
                                        <SortableHeader column="quantity" label="Qty" />
                                        <th className="px-4 py-3 font-medium">Reason</th>
                                        <th className="px-4 py-3 font-medium">Note</th>
                                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {movements.data.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                                No stock movements match your filters.
                                            </td>
                                        </tr>
                                    )}
                                    {movements.data.map((movement) => (
                                        <tr key={movement.id} className="border-sidebar-border/70 dark:border-sidebar-border border-t">
                                            <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
                                                {new Date(movement.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">{movement.product?.name ?? '—'}</td>
                                            <td className="px-4 py-3">
                                                <span className={movement.quantity < 0 ? 'text-red-600' : 'text-green-600'}>
                                                    {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant="secondary">{reasonLabel(movement.reason)}</Badge>
                                            </td>
                                            <td className="text-muted-foreground max-w-xs truncate px-4 py-3">{movement.note ?? '—'}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end">
                                                    <Button variant="ghost" size="icon" onClick={() => destroy(movement)}>
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <Pagination links={movements.links} from={movements.from} to={movements.to} total={movements.total} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}