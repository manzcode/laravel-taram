import { type PaginationLink } from '@/types';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

interface PaginationProps {
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
}

export default function Pagination({ links, from, to, total }: PaginationProps) {
    // No need to render controls when everything fits on one page.
    if (total === 0 || links.length <= 3) {
        return (
            <div className="text-muted-foreground px-1 py-3 text-sm">
                {total} result{total === 1 ? '' : 's'}
            </div>
        );
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-3">
            <p className="text-muted-foreground text-sm">
                Showing {from ?? 0}–{to ?? 0} of {total}
            </p>
            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            preserveState
                            className={cn(
                                'min-w-9 rounded-md border px-3 py-1.5 text-center text-sm transition-colors',
                                link.active
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'border-sidebar-border/70 dark:border-sidebar-border hover:bg-muted',
                            )}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span
                            key={index}
                            className="text-muted-foreground min-w-9 cursor-not-allowed rounded-md border border-transparent px-3 py-1.5 text-center text-sm"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ),
                )}
            </div>
        </div>
    );
}