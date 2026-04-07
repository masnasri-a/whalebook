import { type InputHTMLAttributes, type ReactNode, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
  variant?: "default" | "underline";
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, icon, variant = "default", ...props }, ref) => (
    <div className="relative">
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-12 w-full text-sm text-[#1C1C2E] placeholder:text-[#8E8E93] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          variant === "underline"
            ? "border-b-2 border-[--color-border] bg-transparent px-1 pb-2 pt-3 focus:border-[#4A8DBF]"
            : "rounded-2xl border-0 bg-[#EFF5FB] px-4 focus:ring-2 focus:ring-[#4A8DBF]/25",
          icon && variant === "underline" && "pr-10",
          icon && variant === "default" && "pl-11",
          className
        )}
        {...props}
      />
      {icon && (
        <div
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#8E8E93]",
            variant === "underline" ? "right-2" : "left-3.5"
          )}
        >
          {icon}
        </div>
      )}
    </div>
  )
);
Input.displayName = "Input";

export { Input, type InputProps };
