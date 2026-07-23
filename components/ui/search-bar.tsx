'use client';

import * as React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchBarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  shortcut?: string;
}

const SearchBar = React.forwardRef<HTMLInputElement, SearchBarProps>(
  (
    {
      className,
      value,
      onChange,
      onClear,
      placeholder = 'Search...',
      shortcut,
      ...props
    },
    ref,
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current!);

    return (
      <div
        className={cn(
          'relative flex h-9 w-full items-center rounded-lg border border-input bg-background px-3 shadow-sm transition-all duration-200',
          'hover:border-accent-foreground/20',
          'focus-within:border-ring focus-within:ring-1 focus-within:ring-ring',
          className,
        )}
        onClick={() => inputRef.current?.focus()}
      >
        <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
          {...props}
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onClear?.();
              inputRef.current?.focus();
            }}
            className="ml-1 rounded p-0.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
        {shortcut && !value ? (
          <kbd className="ml-auto hidden items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:flex">
            {shortcut}
          </kbd>
        ) : null}
      </div>
    );
  },
);
SearchBar.displayName = 'SearchBar';

export { SearchBar };
