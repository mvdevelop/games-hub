import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-gh-primary text-white shadow-sm hover:bg-gh-primary-hover focus-visible:ring-gh-primary',
  secondary: 'border border-gh-border bg-gh-surface text-gh-text hover:bg-gh-surface-raised focus-visible:ring-gh-primary',
  ghost: 'text-gh-text-muted hover:bg-gh-surface-raised hover:text-gh-text focus-visible:ring-gh-primary',
  danger: 'bg-gh-danger text-white hover:bg-red-700 focus-visible:ring-gh-danger',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-gh-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gh-bg disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${className}`}
    />
  );
}

export function Card({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`rounded-gh-lg border border-gh-border bg-gh-surface shadow-gh-card ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center rounded-full bg-gh-primary-muted px-2.5 py-1 text-xs font-semibold text-gh-primary ${className}`}>{children}</span>;
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-gh-md bg-gh-surface-raised ${className}`} />;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-gh-lg border border-dashed border-gh-border bg-gh-surface p-8 text-center">
      <h2 className="text-lg font-semibold text-gh-text">{title}</h2>
      {description && <p className="mt-2 text-sm text-gh-text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
