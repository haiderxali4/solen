import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-ui text-sm font-medium tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-solen-black focus-visible:ring-offset-2 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-solen-black text-solen-off-white hover:bg-solen-charcoal',
        secondary:
          'border border-solen-black bg-transparent text-solen-black hover:bg-solen-black hover:text-solen-off-white',
        ghost:
          'text-solen-black hover:bg-solen-off-white',
        link:
          'text-solen-black underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 rounded-[2px] px-3 text-xs',
        md: 'h-10 rounded-[2px] px-5 py-2',
        lg: 'h-12 rounded-[2px] px-8 text-sm uppercase tracking-widest',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
