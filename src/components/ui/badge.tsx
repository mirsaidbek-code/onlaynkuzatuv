import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-0.5 text-[12px] font-medium leading-5",
  {
    variants: {
      variant: {
        neytral: "bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]",
        asosiy: "bg-[#1E3A5F]/10 text-[#1E3A5F]",
        muvaffaqiyat: "bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]",
        ogohlantirish: "bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]",
        xato: "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]",
      },
    },
    defaultVariants: {
      variant: "neytral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
