import Heading from '@/components/heading';
import CustomerForm from '@/components/customers/customer-form';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Customer, type Product } from '@/types';
import { Head } from '@inertiajs/react';

interface EditCustomerProps {
    customer: Customer;
    products: Pick<Product, 'id' | 'name' | 'sku'>[];
}

export default function EditCustomer({ customer, products }: EditCustomerProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Customers', href: '/customers' },
        { title: 'Edit', href: `/customers/${customer.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${customer.name}`} />
            <div className="px-4 py-6">
                <Heading title="Edit customer" description="Update this customer's information and products" />
                <div className="max-w-2xl">
                    <CustomerForm
                        products={products}
                        submitLabel="Save changes"
                        initialData={{
                            name: customer.name,
                            email: customer.email,
                            address: customer.address ?? '',
                            phone: customer.phone ?? '',
                            product_ids: customer.products?.map((p) => p.id) ?? [],
                        }}
                        onSubmit={(form) => form.put(route('customers.update', customer.id))}
                    />
                </div>
            </div>
        </AppLayout>
    );
}