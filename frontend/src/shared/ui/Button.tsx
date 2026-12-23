import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center font-semibold rounded-lg transition-colors select-none ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed';

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-vino-700 text-white hover:bg-vino-800 active:bg-vino-900 focus-visible:ring-vino-700 disabled:bg-vino-200 disabled:text-white',
  secondary:
    'border border-gray-300 bg-white text-gray-800 hover:border-vino-700 hover:text-vino-800 focus-visible:ring-vino-700 disabled:border-gray-200 disabled:text-gray-400',
  tertiary:
    'text-vino-800 hover:bg-vino-50 focus-visible:ring-vino-700 disabled:text-gray-400',
  danger:
    'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-600 disabled:bg-red-200',
  inverse:
    'bg-white text-vino-900 hover:bg-vino-50 focus-visible:ring-white focus-visible:ring-offset-vino-900',
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2',
};

function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className = ''): string {
  return `${base} ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
    >
      {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
}

/** Enlace de navegación con apariencia de botón (mismas variantes y tamaños). */
export function ButtonLink({ variant = 'primary', size = 'md', icon, iconRight, children, className = '', ...props }: ButtonLinkProps) {
  return (
    <Link {...props} className={buttonClasses(variant, size, className)}>
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}
