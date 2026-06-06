import React from 'react';
import { CtaBlockProps } from '../types';
import { getPaddingClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';

interface CtaBlockComponentProps extends CtaBlockProps {
  isPreview?: boolean;
}

export const CtaBlock: React.FC<CtaBlockComponentProps> = ({
  label,
  url,
  style,
  align,
  padding,
  isPreview = false,
}) => {
  const getButtonClasses = () => {
    const baseClasses = 'inline-block px-8 py-4 font-semibold rounded-lg transition-colors';
    
    switch (style) {
      case 'primary':
        return cn(baseClasses, 'bg-blue-600 text-white hover:bg-blue-700');
      case 'secondary':
        return cn(baseClasses, 'bg-gray-600 text-white hover:bg-gray-700');
      case 'outline':
        return cn(baseClasses, 'border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white');
      default:
        return cn(baseClasses, 'bg-blue-600 text-white hover:bg-blue-700');
    }
  };

  const getAlignmentClass = () => {
    switch (align) {
      case 'left':
        return 'text-left';
      case 'center':
        return 'text-center';
      case 'right':
        return 'text-right';
      default:
        return 'text-center';
    }
  };

  return (
    <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
      <div className={getAlignmentClass()}>
        {isPreview ? (
          <span className={cn(getButtonClasses(), 'cursor-not-allowed')}>
            {label}
          </span>
        ) : (
          <a href={url} className={getButtonClasses()}>
            {label}
          </a>
        )}
      </div>
    </div>
  );
};