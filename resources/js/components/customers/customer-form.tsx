import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type Product } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

export interface CustomerFormData {
    name: string;
    email: string;
    address: string;
    phone: string;
    product_ids: number[];
    [key: string]: string | number[];
}

interface CustomerFormProps {
    products: Pick<Product, 'id' | 'name' | 'sku'>[];
    initialData?: Partial<CustomerFormData>;
    onSubmit: (form: ReturnType<typeof useForm<CustomerFormData>>) => void;
    submitLabel: string;
}

function validate(data: CustomerFormData): Partial<Record<keyof CustomerFormData, string>> {
    const errors: Partial<Record<keyof CustomerFormData, string>> = {};

    if (!data.name.trim()) {
        errors.name = 'The name field is required.';
    }

    if (!data.email.trim()) {
        errors.email = 'The email field is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.email = 'Please enter a valid email address.';
    }

    if (data.product_ids.length === 0) {
        errors.product_ids = 'Select at least one product.';
    }

    return errors;
}

export default function CustomerForm({ products, initialData, onSubmit, submitLabel }: CustomerFormProps) {
    const form = useForm<CustomerFormData>({
        name: initialData?.name ?? '',
        email: initialData?.email ?? '',
        address: initialData?.address ?? '',
        phone: initialData?.phone ?? '',
        product_ids: initialData?.product_ids ?? [],
    });
    const { data, setData, processing, errors } = form;
    const [clientErrors, setClientErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});

    const errorFor = (field: keyof CustomerFormData) => errors[field] ?? clientErrors[field];

    const toggleProduct = (id: number, checked: boolean) => {
        setData('product_ids', checked ? [...data.product_ids, id] : data.product_ids.filter((p) => p !== id));
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        const validationErrors = validate(data);
        setClientErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        onSubmit(form);
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} autoFocus placeholder="Customer name" />
                <InputError message={errorFor('name')} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} placeholder="email@example.com" />
                <InputError message={errorFor('email')} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} placeholder="Optional address" />
                <InputError message={errorFor('address')} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} placeholder="Optional phone" />
                <InputError message={errorFor('phone')} />
            </div>

            <div className="grid gap-2">
                <Label>Products</Label>
                {products.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No products available. Create a product first.</p>
                ) : (
                    <div className="border-sidebar-border/70 dark:border-sidebar-border grid max-h-64 gap-2 overflow-y-auto rounded-md border p-3 sm:grid-cols-2">
                        {products.map((product) => (
                            <label key={product.id} className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={data.product_ids.includes(product.id)}
                                    onCheckedChange={(checked) => toggleProduct(product.id, checked === true)}
                                />
                                <span>
                                    {product.name} <span className="text-muted-foreground">({product.sku})</span>
                                </span>
                            </label>
                        ))}
                    </div>
                )}
                <InputError message={errorFor('product_ids')} />
            </div>

            <div className="flex items-center gap-4">
                <Button type="submit" disabled={processing}>
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}