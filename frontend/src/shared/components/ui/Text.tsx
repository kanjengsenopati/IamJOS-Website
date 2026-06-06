import React from 'react'
import { clsx } from 'clsx'

interface TextProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
  className?: string
  as?: React.ElementType
}

export const Text = {
  H1: ({ children, className, as: Component = 'h1', ...props }: TextProps) => (
    <Component
      className={clsx('text-[22px] font-bold text-slate-900 tracking-tight leading-snug', className)}
      {...props}
    >
      {children}
    </Component>
  ),
  H2: ({ children, className, as: Component = 'h2', ...props }: TextProps) => (
    <Component
      className={clsx('text-[16px] font-semibold text-slate-800 leading-normal', className)}
      {...props}
    >
      {children}
    </Component>
  ),
  Amount: ({ children, className, as: Component = 'span', ...props }: TextProps) => (
    <Component
      className={clsx('text-[18px] font-bold text-emerald-600 tabular-nums', className)}
      {...props}
    >
      {children}
    </Component>
  ),
  Label: ({ children, className, as: Component = 'span', ...props }: TextProps) => (
    <Component
      className={clsx('text-[11px] font-bold uppercase tracking-widest text-slate-400', className)}
      {...props}
    >
      {children}
    </Component>
  ),
  Body: ({ children, className, as: Component = 'p', ...props }: TextProps) => (
    <Component
      className={clsx('text-[14px] font-medium text-slate-600 leading-relaxed', className)}
      {...props}
    >
      {children}
    </Component>
  ),
  Caption: ({ children, className, as: Component = 'span', ...props }: TextProps) => (
    <Component
      className={clsx('text-[12px] font-normal italic text-slate-400', className)}
      {...props}
    >
      {children}
    </Component>
  ),
}
