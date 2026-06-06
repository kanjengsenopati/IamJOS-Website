import React from 'react';
import { SpacerBlockProps } from '../types';
import { cn } from '../../../shared/utils/cn';

interface SpacerBlockComponentProps extends SpacerBlockProps {
  isPreview?: boolean;
}

export const SpacerBlock: React.FC<SpacerBlockComponentProps> = ({
  size,
  isPreview = false,
}) => {
  const getSpacerClass = () => {
    switch (size) {
      case 'xs':
        return 'h-4';
      case 'sm':
        return 'h-8';
      case 'md':
        return 'h-16';
      case 'lg':
        return 'h-24';
      case 'xl':
        return 'h-32';
      default:
        return 'h-16';
    }
  };

  return (
    <div className={cn('w-full', getSpacerClass())}>
      {isPreview && (
        <div className="w-full h-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
            Spacer ({size})
          </span>
        </div>
      )}
    </div>
  );
};