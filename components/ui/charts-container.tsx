import * as React from 'react';
import { cn } from '@/lib/utils';

interface ChartsContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

const ChartsContainer = React.forwardRef<HTMLDivElement, ChartsContainerProps>(
  ({ className, title, description, action, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-xl border bg-card p-4 shadow-sm',
        className,
      )}
      {...props}
    >
      {title || action ? (
        <div className="mb-4 flex items-start justify-between">
          <div className="space-y-0.5">
            {title ? (
              <p className="text-sm font-medium text-foreground">{title}</p>
            ) : null}
            {description ? (
              <p className="text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action ? <div>{action}</div> : null}
        </div>
      ) : null}
      <div className="h-full w-full">{children}</div>
    </div>
  ),
);
ChartsContainer.displayName = 'ChartsContainer';

const ChartTooltip = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'rounded-lg border bg-popover px-3 py-1.5 text-sm shadow-md',
      className,
    )}
    {...props}
  />
));
ChartTooltip.displayName = 'ChartTooltip';

const ChartLegend = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground',
      className,
    )}
    {...props}
  />
));
ChartLegend.displayName = 'ChartLegend';

const ChartLegendItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { color?: string; label: string }
>(({ className, color, label, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-1.5', className)}
    {...props}
  >
    <span
      className="h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: color || 'hsl(var(--chart))' }}
    />
    <span>{label}</span>
  </div>
));
ChartLegendItem.displayName = 'ChartLegendItem';

export { ChartsContainer, ChartTooltip, ChartLegend, ChartLegendItem };
