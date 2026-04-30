import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold tracking-tight ring-offset-background transition-all duration-300 ease-spring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]",
  {
    variants: {
      variant: {
        default: "pillow-primary rounded-full hover:brightness-110",
        secondary: "pillow rounded-full text-foreground hover:brightness-125",
        destructive:
          "rounded-full text-destructive-foreground bg-gradient-to-b from-[hsl(0_90%_72%)] to-[hsl(0_90%_55%)] shadow-pillow hover:brightness-110",
        outline:
          "rounded-full border border-border bg-surface-glass/40 backdrop-blur-md text-foreground hover:bg-surface-raised",
        ghost: "rounded-full text-muted-foreground hover:text-foreground hover:bg-surface-raised/60",
        link: "text-primary underline-offset-4 hover:underline rounded-none",
      },
      size: {
        default: "h-14 px-8 text-base",
        sm: "h-11 px-5 text-sm",
        lg: "h-16 px-10 text-lg",
        xl: "h-20 px-12 text-xl",
        icon: "h-12 w-12 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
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
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
        <span className="relative z-[1] flex items-center gap-2">{children}</span>
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
