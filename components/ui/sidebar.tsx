'use client';

import * as React from 'react';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import { cn } from '@/lib/utils';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface SidebarContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const SidebarContext = React.createContext<SidebarContextValue>({
  collapsed: false,
  setCollapsed: () => {},
});

const useSidebar = () => React.useContext(SidebarContext);

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  defaultCollapsed?: boolean;
}

const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  ({ className, defaultCollapsed = false, children, ...props }, ref) => {
    const [collapsed, setCollapsed] = React.useState(defaultCollapsed);

    return (
      <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
        <aside
          ref={ref}
          data-state={collapsed ? 'collapsed' : 'expanded'}
          className={cn(
            'group/sidebar flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300 ease-smooth',
            collapsed ? 'w-14' : 'w-60',
            className,
          )}
          {...props}
        >
          {children}
        </aside>
      </SidebarContext.Provider>
    );
  },
);
Sidebar.displayName = 'Sidebar';

const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex h-14 items-center border-b border-sidebar-border px-4',
      className,
    )}
    {...props}
  />
));
SidebarHeader.displayName = 'SidebarHeader';

const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex-1 overflow-y-auto p-2', className)}
    {...props}
  />
));
SidebarContent.displayName = 'SidebarContent';

const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'border-t border-sidebar-border p-2',
      className,
    )}
    {...props}
  />
));
SidebarFooter.displayName = 'SidebarFooter';

interface SidebarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
}

const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(
  ({ className, title, children, ...props }, ref) => {
    const { collapsed } = useSidebar();
    return (
      <div
        ref={ref}
        className={cn('mb-2', className)}
        {...props}
      >
        {title && !collapsed ? (
          <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {title}
          </p>
        ) : null}
        {children}
      </div>
    );
  },
);
SidebarGroup.displayName = 'SidebarGroup';

interface SidebarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  active?: boolean;
}

const SidebarItem = React.forwardRef<HTMLButtonElement, SidebarItemProps>(
  ({ className, icon, children, active, ...props }, ref) => {
    const { collapsed } = useSidebar();
    return (
      <button
        ref={ref}
        data-active={active ? 'true' : undefined}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
          'hover:bg-sidebar-accent hover:text-sidebar-foreground',
          'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground data-[active=true]:font-semibold',
          collapsed && 'justify-center px-2',
          className,
        )}
        {...props}
      >
        {icon ? (
          <span className="flex h-5 w-5 shrink-0 items-center justify-center text-muted-foreground group-data-[active=true]/item:text-sidebar-foreground">
            {icon}
          </span>
        ) : null}
        {!collapsed ? (
          <span className="truncate">{children}</span>
        ) : null}
      </button>
    );
  },
);
SidebarItem.displayName = 'SidebarItem';

const SidebarCollapsible = CollapsiblePrimitive.Root;

const SidebarCollapsibleTrigger = React.forwardRef<
  React.ElementRef<typeof CollapsiblePrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Trigger>
>(({ className, children, ...props }, ref) => {
  const { collapsed } = useSidebar();
  return (
    <CollapsiblePrimitive.Trigger
      ref={ref}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 hover:bg-sidebar-accent',
        collapsed && 'justify-center px-2',
        className,
      )}
      {...props}
    >
      {children}
      {!collapsed ? (
        <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-90" />
      ) : null}
    </CollapsiblePrimitive.Trigger>
  );
});
SidebarCollapsibleTrigger.displayName = 'SidebarCollapsibleTrigger';

const SidebarCollapsibleContent = CollapsiblePrimitive.Content;

const SidebarToggle = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => {
  const { collapsed, setCollapsed } = useSidebar();
  return (
    <button
      ref={ref}
      onClick={() => setCollapsed(!collapsed)}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground',
        className,
      )}
      {...props}
    >
      {collapsed ? (
        <ChevronRight className="h-4 w-4" />
      ) : (
        <ChevronLeft className="h-4 w-4" />
      )}
    </button>
  );
});
SidebarToggle.displayName = 'SidebarToggle';

export {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarItem,
  SidebarCollapsible,
  SidebarCollapsibleTrigger,
  SidebarCollapsibleContent,
  SidebarToggle,
  useSidebar,
};
