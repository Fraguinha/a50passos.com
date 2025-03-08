import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-block cursor-pointer select-none whitespace-nowrap rounded-bs border border-transparent text-center align-middle font-normal transition-[color,background-color,border-color,box-shadow] duration-150 ease-in-out hover:no-underline focus:outline-none disabled:pointer-events-none disabled:opacity-65",
  {
    variants: {
      variant: {
        primary: "border-[#007bff] bg-[#007bff] text-white hover:border-[#0062cc] hover:bg-[#0069d9] hover:text-white focus-visible:shadow-[0_0_0_.2rem_rgba(38,143,255,.5)]",
        secondary: "border-[#6c757d] bg-[#6c757d] text-white hover:border-[#545b62] hover:bg-[#5a6268] hover:text-white focus-visible:shadow-[0_0_0_.2rem_rgba(130,138,145,.5)]",
        success: "border-success bg-success text-white hover:border-[#1e7e34] hover:bg-[#218838] hover:text-white focus-visible:shadow-[0_0_0_.2rem_rgba(72,180,97,.5)]",
        danger: "border-danger bg-danger text-white hover:border-[#bd2130] hover:bg-[#c82333] hover:text-white focus-visible:shadow-[0_0_0_.2rem_rgba(225,83,97,.5)]",
        warning: "border-warning bg-warning text-body hover:border-[#d39e00] hover:bg-[#e0a800] hover:text-body focus-visible:shadow-[0_0_0_.2rem_rgba(222,170,12,.5)]",
        info: "border-info bg-info text-white hover:border-[#117a8b] hover:bg-[#138496] hover:text-white focus-visible:shadow-[0_0_0_.2rem_rgba(58,176,195,.5)]",
        "outline-info": "border-info text-info hover:bg-info hover:text-white focus-visible:shadow-[0_0_0_.2rem_rgba(23,162,184,.5)]",
        "outline-navy": "border-navy text-navy hover:bg-navy hover:text-white focus-visible:bg-navy focus-visible:text-white",
      },
      size: {
        default: "px-3 py-1.5 text-base leading-normal",
        sm: "rounded-[.2rem] px-2 py-1 text-[.875rem] leading-normal",
        lg: "rounded-[.3rem] px-4 py-2 text-[1.25rem] leading-normal",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...(asChild ? {} : { type })}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
