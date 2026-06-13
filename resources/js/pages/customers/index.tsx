import Heading from '@/components/heading';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Customer, type Paginated } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ChevronsUpDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Customers', href: '/customers' }];

type SortColumn = 'name' | 'email' | 'created_at';
type Direction = 'asc' | 'desc';

interface Filters {
    name: string;
    email: string;
    address: string;
    sort: SortColumn;
    direction: Direction;
}

interface CustomersIndexProps {
    customers: Paginated<Customer>;
    filters: Filters;
}

export default function CustomersIndex({ customers, filters }: CustomersIndexProps) {
    const [name, setName] = useState(filters.name);
    const [email, setEmail] = useState(filters.email);
    const [address, setAddress] = useState(filters.address);
    const isFirstRender = useRef(true);

    const reload = (overrides: Partial<Filters> = {}) => {
        const query = { name, email, address, sort: filters.sort, direction: filters.direction, ...overrides };
        const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== '' && value !== null));

        router.get(route('customers.index'), params, { preserveState: true, preserveScroll: true, replace: true });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timeout = setTimeout(() => reload(), 300);
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [name, email, address]);

    const sortBy = (column: SortColumn) => {
        const direction: Direction = filters.sort === column && filters.direction === 'asc' ? 'desc' : 'asc';
        reload({ sort: column, direction });
    };

    const clearFilters = () => {
        setName('');
        setEmail('');
        setAddress('');
        router.get(route('customers.index'), {}, { preserveScroll: true, replace: true });
    };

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

    const destroy = (customer: Customer) => {
        if (confirm(`Delete "${customer.name}"? This cannot be undone.`)) {
            router.delete(route('customers.destroy', customer.id), { preserveScroll: true });
        }
    };

    const hasFilters = name !== '' || email !== '' || address !== '';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customers" />
            <div className="px-4 py-6">
                <div className="mb-6 flex items-center justify-between">
                    <Heading title="Customers" description="Manage your customers and their products" />
                    <Button asChild>
                        <Link href={route('customers.create')}>
                            <Plus className="h-4 w-4" />
                            New customer
                        </Link>
                    </Button>
                </div>

                {/* Filters */}
                <div className="mb-4 flex flex-wrap items-end gap-3">
                    <div className="grid gap-1">
                        <label htmlFor="f-name" className="text-muted-foreground text-xs">
                            Name
                        </label>
                        <Input id="f-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name…" className="w-48" />
                    </div>
                    <div className="grid gap-1">
                        <label htmlFor="f-email" className="text-muted-foreground text-xs">
                            Email
                        </label>
                        <Input id="f-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email…" className="w-48" />
                    </div>
                    <div className="grid gap-1">
                        <label htmlFor="f-address" className="text-muted-foreground text-xs">
                            Address
                        </label>
                        <Input id="f-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address…" className="w-48" />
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
                                <SortableHeader column="email" label="Email" />
                                <th className="px-4 py-3 font-medium">Address</th>
                                <th className="px-4 py-3 font-medium">Phone</th>
                                <th className="px-4 py-3 font-medium">Products</th>
                                <th className="px-4 py-3 text-right font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                                        No customers match your filters.
                                    </td>
                                </tr>
                            )}
                            {customers.data.map((customer) => (
                                <tr key={customer.id} className="border-sidebar-border/70 dark:border-sidebar-border border-t">
                                    <td className="px-4 py-3">{customer.name}</td>
                                    <td className="text-muted-foreground px-4 py-3">{customer.email}</td>
                                    <td className="text-muted-foreground max-w-xs truncate px-4 py-3">{customer.address ?? '—'}</td>
                                    <td className="text-muted-foreground px-4 py-3">{customer.phone ?? '—'}</td>
                                    <td className="px-4 py-3">
                                        <Badge variant="secondary">{customer.products_count ?? 0}</Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button variant="ghost" size="icon" asChild>
                                                <Link href={route('customers.edit', customer.id)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => destroy(customer)}>
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={customers.links} from={customers.from} to={customers.to} total={customers.total} />
            </div>
        </AppLayout>
    );
}