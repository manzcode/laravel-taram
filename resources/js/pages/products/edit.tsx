import Heading from '@/components/heading';
import ProductForm from '@/components/products/product-form';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Product } from '@/types';
import { Head } from '@inertiajs/react';

interface EditProductProps {
    product: Product;
}

export default function EditProduct({ product }: EditProductProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Products', href: '/products' },
        { title: 'Edit', href: `/products/${product.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${product.name}`} />
            <div className="px-4 py-6">
                <Heading title="Edit product" description="Update this product's information" />
                <div className="max-w-xl">
                    <ProductForm
                        submitLabel="Save changes"
                        initialData={{
                            name: product.name,
                            description: product.description ?? '',
                            sku: product.sku,
                            price: String(product.price),
                            is_active: product.is_active,
                        }}
                        onSubmit={(form) => form.put(route('products.update', product.id))}
                    />
                </div>
            </div>
        </AppLayout>
    );
}