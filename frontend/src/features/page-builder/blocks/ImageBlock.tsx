import React from 'react';
import { ImageBlockProps } from '../types';
import { getPaddingClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';
import { ImageIcon } from 'lucide-react';

interface ImageBlockComponentProps extends ImageBlockProps {
  isPreview?: boolean;
}

export const ImageBlock: React.FC<ImageBlockComponentProps> = ({
  media_id,
  alt,
  caption,
  padding,
}) => {
  // In a real app, you'd fetch the image URL from the media API using media_id
  const imageUrl = media_id ? `/api/media/${media_id}` : null;

  return (
    <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
      <figure className="text-center">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={alt}
            className="mx-auto rounded-lg shadow-lg max-w-full h-auto"
          />
        ) : (
          <div className="mx-auto bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-12 max-w-2xl">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">
              {media_id === 0 ? 'Select an image' : 'Image not found'}
            </p>
            {alt && (
              <p className="text-gray-400 text-sm mt-2">Alt text: {alt}</p>
            )}
          </div>
        )}
        
        {caption && (
          <figcaption className="mt-4 text-gray-600 text-sm italic">
            {caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
};