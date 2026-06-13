import ProductForm from '@/components/products/product-form';
import Heading from '@/components/heading';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Products', href: '/products' },
    { title: 'Create', href: '/products/create' },
];

export default function CreateProduct() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create product" />
            <div className="px-4 py-6">
                <Heading title="Create product" description="Add a new product to your catalog" />
                <div className="max-w-xl">
                    <ProductForm
                        submitLabel="Create"
                        onSubmit={(form) => form.post(route('products.store'))}
                    />
                </div>
            </div>
        </AppLayout>
    );
}