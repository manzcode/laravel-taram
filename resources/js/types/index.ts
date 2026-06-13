import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    [key: string]: unknown;
}

export interface Product {
    id: number;
    name: string;
    description: string | null;
    sku: string;
    price: number | string;
    is_active: boolean;
    current_quantity: number;
    created_at: string;
    updated_at: string;
}

export type StockReason = 'purchase' | 'sale' | 'adjustment' | 'return';

export interface StockMovement {
    id: number;
    product_id: number;
    quantity: number;
    reason: StockReason;
    note: string | null;
    created_at: string;
    updated_at: string;
    product?: Pick<Product, 'id' | 'name' | 'sku'>;
}

export interface ReasonOption {
    value: StockReason;
    label: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
    total: number;
}

export interface Customer {
    id: number;
    name: string;
    email: string;
    address: string | null;
    phone: string | null;
    created_at: string;
    updated_at: string;
    products?: Pick<Product, 'id'>[];
    products_count?: number;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}
