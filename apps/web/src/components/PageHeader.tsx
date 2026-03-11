import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ 
  title, 
  subtitle, 
  breadcrumbs, 
  actions, 
  className = "" 
}: PageHeaderProps) {
  return (
    <div className={`mb-10 ${className}`}>
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="flex items-center gap-2 text-sm mb-6">
          {breadcrumbs.map((bc, i) => (
            <div key={i} className="flex items-center gap-2">
              {bc.href ? (
                <Link 
                  to={bc.href} 
                  className="text-muted-foreground hover:text-primary font-medium transition-colors"
                >
                  {bc.label}
                </Link>
              ) : (
                <span className="text-primary font-semibold">{bc.label}</span>
              )}
              {i < breadcrumbs.length - 1 && (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Title and Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-black text-foreground leading-tight tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground text-lg mt-2 font-medium">
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-3">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
