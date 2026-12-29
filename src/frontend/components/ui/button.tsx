import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent text-center font-semibold leading-none transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out hover:no-underline active:translate-y-px disabled:pointer-events-none disabled:opacity-60 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-navy text-white shadow-soft hover:bg-navy-light hover:text-white hover:shadow-card active:bg-navy-deep",
        teal: "bg-teal text-white shadow-soft hover:bg-teal-dark hover:text-white hover:shadow-card active:bg-teal-dark",
        light: "bg-white text-navy shadow-soft hover:bg-mint hover:text-navy hover:shadow-card active:bg-gray-200",
        outline: "border-navy/80 bg-transparent text-navy hover:border-navy hover:bg-navy hover:text-white active:bg-navy-deep",
        "outline-light": "border-white/60 bg-transparent text-white hover:border-white hover:bg-white hover:text-navy active:bg-mint",
        galaxia: "bg-galaxia text-navy shadow-soft hover:bg-galaxia-dark hover:text-navy hover:shadow-card active:bg-galaxia-dark",
        whatsapp: "bg-whatsapp-dark text-white shadow-soft hover:bg-whatsapp-deep hover:text-white hover:shadow-card",
        secondary: "bg-gray-200 text-navy hover:bg-gray-300 hover:text-navy active:bg-gray-400",
        ghost: "text-navy hover:bg-navy/[.06] hover:text-navy active:bg-navy/10",
        danger: "bg-danger text-white shadow-soft hover:bg-[#c82333] hover:text-white active:bg-[#bd2130]",
      },
      size: {
        default: "h-11 px-5 text-[.9375rem]",
        sm: "h-9 px-3.5 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "h-9 w-9 p-0",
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
