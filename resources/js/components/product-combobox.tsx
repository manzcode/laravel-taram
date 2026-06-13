import { type Product } from '@/types';
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { useState } from 'react';

type ProductOption = Pick<Product, 'id' | 'name' | 'sku'>;

interface ProductComboboxProps {
    products: ProductOption[];
    /** Selected product id as a string, or '' for none. */
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export default function ProductCombobox({ products, value, onChange, placeholder = 'Search a product…', className = '' }: ProductComboboxProps) {
    const [query, setQuery] = useState('');

    const selected = products.find((p) => String(p.id) === value) ?? null;

    const filtered =
        query === ''
            ? products
            : products.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(query.toLowerCase()));

    return (
        <Combobox
            value={selected}
            onChange={(product: ProductOption | null) => onChange(product ? String(product.id) : '')}
            onClose={() => setQuery('')}
        >
            <div className={`relative ${className}`}>
                <div className="border-input bg-background focus-within:ring-ring flex h-10 items-center rounded-md border pr-2 focus-within:ring-2 focus-within:ring-offset-2">
                    <ComboboxInput
                        className="placeholder:text-muted-foreground h-full w-full rounded-md bg-transparent px-3 text-sm focus:outline-none"
                        placeholder={placeholder}
                        displayValue={(product: ProductOption | null) => product?.name ?? ''}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {selected && (
                        <button
                            type="button"
                            onClick={() => onChange('')}
                            className="text-muted-foreground hover:text-foreground mr-1"
                            aria-label="Clear"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                    <ComboboxButton className="text-muted-foreground">
                        <ChevronsUpDown className="h-4 w-4" />
                    </ComboboxButton>
                </div>

                <ComboboxOptions className="border-input bg-popover absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border p-1 shadow-md empty:hidden">
                    {filtered.length === 0 && <div className="text-muted-foreground px-2 py-1.5 text-sm">No product found.</div>}
                    {filtered.map((product) => (
                        <ComboboxOption
                            key={product.id}
                            value={product}
                            className="data-[focus]:bg-accent data-[focus]:text-accent-foreground flex cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm"
                        >
                            {({ selected: isSelected }) => (
                                <>
                                    <span>
                                        {product.name} <span className="text-muted-foreground">({product.sku})</span>
                                    </span>
                                    {isSelected && <Check className="h-4 w-4" />}
                                </>
                            )}
                        </ComboboxOption>
                    ))}
                </ComboboxOptions>
            </div>
        </Combobox>
    );
}