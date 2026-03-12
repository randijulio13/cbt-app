import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";

/** Utility to merge class names */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Simplified Shadcn-style AlertDialog
 * Note: For a full production app, use @radix-ui/react-alert-dialog
 */

interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

const AlertDialog = ({
  open,
  onOpenChange,
  children,
  className,
}: AlertDialogProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => onOpenChange(false)}
      />
      {/* Content */}
      <div
        className={cn(
          "relative z-50 w-full max-w-lg p-6 bg-card border border-border shadow-2xl rounded-[2.5rem] animate-in zoom-in-95 fade-in duration-300",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
};

const AlertDialogContent = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => <div className={cn("flex flex-col gap-6", className)}>{children}</div>;

const AlertDialogHeader = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
  >
    {children}
  </div>
);

const AlertDialogFooter = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-border",
      className,
    )}
  >
    {children}
  </div>
);

const AlertDialogTitle = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <h2 className={cn("text-2xl font-black tracking-tight", className)}>
    {children}
  </h2>
);

const AlertDialogDescription = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <p
    className={cn(
      "text-sm text-muted-foreground font-medium leading-relaxed",
      className,
    )}
  >
    {children}
  </p>
);

const AlertDialogAction = ({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) => (
  <button
    onClick={onClick}
    className={cn(
      "inline-flex h-14 items-center justify-center rounded-2xl bg-primary px-8 text-sm font-black text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all uppercase tracking-widest",
      className,
    )}
  >
    {children}
  </button>
);

const AlertDialogCancel = ({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) => (
  <button
    onClick={onClick}
    className={cn(
      "inline-flex h-14 items-center justify-center rounded-2xl border-2 border-primary/20 bg-transparent px-8 text-sm font-black text-primary hover:bg-primary/5 transition-all uppercase tracking-widest",
      className,
    )}
  >
    {children}
  </button>
);

export {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
