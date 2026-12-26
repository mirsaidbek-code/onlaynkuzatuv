import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, hasError, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-[6px] border bg-white px-3 py-2 text-[14px] text-[#111827] placeholder:text-[#9CA3AF] transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#F3F4F6] disabled:text-[#6B7280]",
          hasError
            ? "border-[#B91C1C] focus-visible:border-[#B91C1C]"
            : "border-[#E5E7EB] focus-visible:border-[#1E3A5F]",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
