import React from 'react';
import { TwoColumnBlockProps } from '../types';
import { getPaddingClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';

interface TwoColumnBlockComponentProps extends TwoColumnBlockProps {
  isPreview?: boolean;
}

export const TwoColumnBlock: React.FC<TwoColumnBlockComponentProps> = ({
  left_content,
  right_content,
  split,
  padding,
}) => {
  const getGridClass = () => {
    switch (split) {
      case '50-50':
        return 'grid-cols-1 lg:grid-cols-2';
      case '60-40':
        return 'grid-cols-1 lg:grid-cols-[60%_40%]';
      case '40-60':
        return 'grid-cols-1 lg:grid-cols-[40%_60%]';
      default:
        return 'grid-cols-1 lg:grid-cols-2';
    }
  };

  return (
    <div className={cn('max-w-6xl mx-auto px-4', getPaddingClass(padding))}>
      <div className={cn('grid gap-8 lg:gap-12', getGridClass())}>
        {/* Left Column */}
        <div className="prose prose-lg max-w-none">
          <div dangerouslySetInnerHTML={{ __html: left_content }} />
        </div>

        {/* Right Column */}
        <div className="prose prose-lg max-w-none">
          <div dangerouslySetInnerHTML={{ __html: right_content }} />
        </div>
      </div>
    </div>
  );
};