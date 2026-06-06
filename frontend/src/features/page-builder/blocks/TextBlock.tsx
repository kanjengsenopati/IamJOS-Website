import React from 'react';
import { TextBlockProps } from '../types';
import { getPaddingClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';

interface TextBlockComponentProps extends TextBlockProps {
  isPreview?: boolean;
}

export const TextBlock: React.FC<TextBlockComponentProps> = ({
  content,
  padding,
}) => {
  return (
    <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
      <div 
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
};