import React from 'react';
import { GalleryBlockProps } from '../types';
import { getPaddingClass, getGridClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';
import { Images } from 'lucide-react';

interface GalleryBlockComponentProps extends GalleryBlockProps {
  isPreview?: boolean;
}

export const GalleryBlock: React.FC<GalleryBlockComponentProps> = ({
  media_ids,
  columns,
  padding,
}) => {
  // In a real app, you'd fetch the image URLs from the media API using media_ids
  const images = media_ids.map(id => ({
    id,
    url: `/api/media/${id}`,
    alt: `Gallery image ${id}`,
  }));

  if (media_ids.length === 0) {
    return (
      <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
        <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <Images className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No images selected</p>
          <p className="text-gray-400 text-sm mt-2">Add images to create a gallery</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('max-w-6xl mx-auto px-4', getPaddingClass(padding))}>
      <div className={cn('grid gap-6', getGridClass(columns))}>
        {images.map((image) => (
          <div key={image.id} className="relative group">
            <div className="aspect-w-16 aspect-h-9 bg-gray-200 rounded-lg overflow-hidden">
              <img
                src={image.url}
                alt={image.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};