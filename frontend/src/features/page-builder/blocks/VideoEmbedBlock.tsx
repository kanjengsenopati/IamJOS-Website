import React from 'react';
import { VideoEmbedBlockProps } from '../types';
import { getPaddingClass, getVideoEmbedUrl, extractVideoId } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';
import { Play, AlertCircle } from 'lucide-react';

interface VideoEmbedBlockComponentProps extends VideoEmbedBlockProps {
  isPreview?: boolean;
}

export const VideoEmbedBlock: React.FC<VideoEmbedBlockComponentProps> = ({
  url,
  caption,
  padding,
}) => {
  const embedUrl = getVideoEmbedUrl(url);
  const { platform } = extractVideoId(url);

  if (!url) {
    return (
      <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
        <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No video URL provided</p>
          <p className="text-gray-400 text-sm mt-2">Enter a YouTube or Vimeo URL</p>
        </div>
      </div>
    );
  }

  if (!embedUrl) {
    return (
      <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-12 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-600 font-medium">Invalid video URL</p>
          <p className="text-red-500 text-sm mt-2">Please enter a valid YouTube or Vimeo URL</p>
          <p className="text-gray-500 text-xs mt-2 font-mono bg-white px-2 py-1 rounded">
            {url}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('max-w-4xl mx-auto px-4', getPaddingClass(padding))}>
      <div className="relative">
        {/* Video Embed */}
        <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-lg shadow-lg">
          <iframe
            src={embedUrl}
            title={`${platform} video player`}
            className="absolute top-0 left-0 w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {/* Platform Badge */}
        <div className="absolute top-3 right-3">
          <span className={cn(
            'px-2 py-1 text-xs font-medium rounded-md text-white',
            platform === 'youtube' ? 'bg-red-600' : 'bg-blue-600'
          )}>
            {platform?.toUpperCase()}
          </span>
        </div>

        {/* Caption */}
        {caption && (
          <p className="mt-4 text-center text-gray-600 text-sm italic">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
};