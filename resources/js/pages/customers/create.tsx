import Heading from '@/components/heading';
import CustomerForm from '@/components/customers/customer-form';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Product } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Customers', href: '/customers' },
    { title: 'Create', href: '/customers/create' },
];

interface CreateCustomerProps {
    products: Pick<Product, 'id' | 'name' | 'sku'>[];
}

export default function CreateCustomer({ products }: CreateCustomerProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create customer" />
            <div className="px-4 py-6">
                <Heading title="Create customer" description="Add a new customer and link their products" />
                <div className="max-w-2xl">
                    <CustomerForm products={products} submitLabel="Create" onSubmit={(form) => form.post(route('customers.store'))} />
                </div>
            </div>
        </AppLayout>
    );
}
