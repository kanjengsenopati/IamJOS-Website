import React from 'react';
import { PageBuilderBlock } from '../types';
import { HeroBlock } from '../blocks/HeroBlock';
import { TextBlock } from '../blocks/TextBlock';
import { ImageBlock } from '../blocks/ImageBlock';
import { GalleryBlock } from '../blocks/GalleryBlock';
import { CtaBlock } from '../blocks/CtaBlock';
import { TwoColumnBlock } from '../blocks/TwoColumnBlock';
import { CardsGridBlock } from '../blocks/CardsGridBlock';
import { VideoEmbedBlock } from '../blocks/VideoEmbedBlock';
import { SpacerBlock } from '../blocks/SpacerBlock';

interface BlockRendererProps {
  block: PageBuilderBlock;
  isPreview?: boolean;
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({ 
  block,
  isPreview = false 
}) => {
  switch (block.type) {
    case 'hero':
      return <HeroBlock {...block.props} isPreview={isPreview} />;
    
    case 'text':
      return <TextBlock {...block.props} isPreview={isPreview} />;
    
    case 'image':
      return <ImageBlock {...block.props} isPreview={isPreview} />;
    
    case 'gallery':
      return <GalleryBlock {...block.props} isPreview={isPreview} />;
    
    case 'cta':
      return <CtaBlock {...block.props} isPreview={isPreview} />;
    
    case 'two_column':
      return <TwoColumnBlock {...block.props} isPreview={isPreview} />;
    
    case 'cards_grid':
      return <CardsGridBlock {...block.props} isPreview={isPreview} />;
    
    case 'video_embed':
      return <VideoEmbedBlock {...block.props} isPreview={isPreview} />;
    
    case 'spacer':
      return <SpacerBlock {...block.props} />;
    
    default:
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm font-medium">
            Unknown block type: {(block as any).type}
          </p>
        </div>
      );
  }
};