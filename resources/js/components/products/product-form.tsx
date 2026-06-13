import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

export interface ProductFormData {
    name: string;
    description: string;
    sku: string;
    price: string;
    is_active: boolean;
    [key: string]: string | boolean;
}

interface ProductFormProps {
    initialData?: Partial<ProductFormData>;
    /** Called with the inertia form helpers. Use it to submit (post/put). */
    onSubmit: (form: ReturnType<typeof useForm<ProductFormData>>) => void;
    submitLabel: string;
}

/**
 * Client-side validation. Mirrors the Laravel rules in StoreProductRequest so the
 * user gets instant feedback before the request is sent. Server-side errors still
 * win and are merged via inertia's `errors`.
 */
function validate(data: ProductFormData): Partial<Record<keyof ProductFormData, string>> {
    const errors: Partial<Record<keyof ProductFormData, string>> = {};

    if (!data.name.trim()) {
        errors.name = 'The name field is required.';
    } else if (data.name.length > 255) {
        errors.name = 'The name may not be greater than 255 characters.';
    }

    if (!data.sku.trim()) {
        errors.sku = 'The SKU field is required.';
    } else if (data.sku.length > 50) {
        errors.sku = 'The SKU may not be greater than 50 characters.';
    }

    if (data.price === '') {
        errors.price = 'The price field is required.';
    } else if (isNaN(Number(data.price))) {
        errors.price = 'The price must be a number.';
    } else if (Number(data.price) < 0) {
        errors.price = 'The price must be at least 0.';
    }

    return errors;
}

export default function ProductForm({ initialData, onSubmit, submitLabel }: ProductFormProps) {
    const form = useForm<ProductFormData>({
        name: initialData?.name ?? '',
        description: initialData?.description ?? '',
        sku: initialData?.sku ?? '',
        price: initialData?.price ?? '',
        is_active: initialData?.is_active ?? true,
    });
    const { data, setData, processing, errors } = form;
    const [clientErrors, setClientErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        const validationErrors = validate(data);
        setClientErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        onSubmit(form);
    };

    // Server errors take precedence over the (already cleared) client errors.
    const errorFor = (field: keyof ProductFormData) => errors[field] ?? clientErrors[field];

    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    autoFocus
                    placeholder="Product name"
                />
                <InputError message={errorFor('name')} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" value={data.sku} onChange={(e) => setData('sku', e.target.value)} placeholder="SKU-001" />
                <InputError message={errorFor('sku')} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="price">Price</Label>
                <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={data.price}
                    onChange={(e) => setData('price', e.target.value)}
                    placeholder="0.00"
                />
                <InputError message={errorFor('price')} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    rows={4}
                    placeholder="Optional description"
                    className="border-input placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
                <InputError message={errorFor('description')} />
            </div>

            <div className="flex items-center gap-2">
                <Checkbox id="is_active" checked={data.is_active} onCheckedChange={(checked) => setData('is_active', checked === true)} />
                <Label htmlFor="is_active">Active</Label>
            </div>
            <InputError message={errorFor('is_active')} />

            <div className="flex items-center gap-4">
                <Button type="submit" disabled={processing}>
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}