import React from 'react';
import { HeroBlockProps } from '../types';
import { getPaddingClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';

interface HeroBlockComponentProps extends HeroBlockProps {
  isPreview?: boolean;
}

export const HeroBlock: React.FC<HeroBlockComponentProps> = ({
  title,
  subtitle,
  cta_label,
  cta_url,
  bg_image_id,
  padding,
  isPreview = false,
}) => {
  // In a real app, you'd fetch the image URL from the media API using bg_image_id
  const backgroundImageUrl = bg_image_id ? `/api/media/${bg_image_id}` : null;

  return (
    <div 
      className={cn(
        'relative overflow-hidden',
        getPaddingClass(padding)
      )}
    >
      {/* Background Image */}
      {backgroundImageUrl ? (
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImageUrl})` }}
        >
          <div className="absolute inset-0 bg-black bg-opacity-40" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-700" />
      )}

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        <div className="space-y-6">
          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
            {title}
          </h1>

          {/* Subtitle */}
          {subtitle && (
            <p className="text-xl md:text-2xl text-gray-100 max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}

          {/* CTA Button */}
          {cta_label && (
            <div className="pt-4">
              {isPreview ? (
                <span className="inline-block px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg shadow-lg cursor-not-allowed">
                  {cta_label}
                </span>
              ) : (
                <a
                  href={cta_url}
                  className="inline-block px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
                >
                  {cta_label}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};