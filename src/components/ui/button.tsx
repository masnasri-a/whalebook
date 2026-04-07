import { type ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth,
      loading,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A9DB5]/40 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-[#F5A623] text-white hover:bg-[#F5A623]/90 active:scale-[0.98]":
              variant === "primary",
            "bg-[#1A3E6F] text-white hover:bg-[#1A3E6F]/90 active:scale-[0.98]":
              variant === "secondary",
            "bg-transparent text-[#1C1C2E] hover:bg-[#1A3E6F]/5":
              variant === "ghost",
            "border-2 border-[--color-border] text-[#1A3E6F] hover:border-[#1A3E6F] hover:bg-[#1A3E6F]/5":
              variant === "outline",
          },
          {
            "h-8 px-4 text-xs gap-1.5": size === "sm",
            "h-10 px-5 text-sm gap-2": size === "md",
            "h-12 px-7 text-base gap-2.5": size === "lg",
          },
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, type ButtonProps };
