'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface TopbarProps extends React.HTMLAttributes<HTMLElement> {
  sticky?: boolean;
}

const Topbar = React.forwardRef<HTMLElement, TopbarProps>(
  ({ className, sticky = true, children, ...props }, ref) => (
    <header
      ref={ref}
      className={cn(
        'flex h-14 items-center gap-3 border-b bg-topbar px-4',
        sticky && 'sticky top-0 z-30',
        className,
      )}
      {...props}
    >
      {children}
    </header>
  ),
);
Topbar.displayName = 'Topbar';

const TopbarLeft = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-2', className)}
    {...props}
  />
));
TopbarLeft.displayName = 'TopbarLeft';

const TopbarCenter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex flex-1 items-center justify-center gap-2', className)}
    {...props}
  />
));
TopbarCenter.displayName = 'TopbarCenter';

const TopbarRight = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-2', className)}
    {...props}
  />
));
TopbarRight.displayName = 'TopbarRight';

const TopbarTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h1
    ref={ref}
    className={cn('text-sm font-semibold text-foreground', className)}
    {...props}
  />
));
TopbarTitle.displayName = 'TopbarTitle';

const TopbarSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('h-5 w-px bg-border', className)}
    {...props}
  />
));
TopbarSeparator.displayName = 'TopbarSeparator';

export { Topbar, TopbarLeft, TopbarCenter, TopbarRight, TopbarTitle, TopbarSeparator };
