import { BlockType, PageBuilderBlock } from '../types';
import { blockTemplates } from '../config/blockTemplates';

/**
 * Generate a unique ID for a block
 */
export function generateBlockId(): string {
  return `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new block with default properties
 */
export function createDefaultBlock(type: BlockType): PageBuilderBlock {
  const template = blockTemplates.find(t => t.type === type);
  if (!template) {
    throw new Error(`Unknown block type: ${type}`);
  }

  return {
    id: generateBlockId(),
    type,
    props: { ...template.defaultProps },
  } as PageBuilderBlock;
}

/**
 * Get padding class name from padding size
 */
export function getPaddingClass(padding: string): string {
  switch (padding) {
    case 'none':
      return 'py-0';
    case 'small':
      return 'py-4';
    case 'medium':
      return 'py-8';
    case 'large':
      return 'py-16';
    default:
      return 'py-8';
  }
}

/**
 * Get column grid class name from number of columns
 */
export function getGridClass(columns: number): string {
  switch (columns) {
    case 2:
      return 'grid-cols-1 md:grid-cols-2';
    case 3:
      return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    case 4:
      return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
    default:
      return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
  }
}

/**
 * Extract video ID from YouTube or Vimeo URL
 */
export function extractVideoId(url: string): { platform: 'youtube' | 'vimeo' | null; id: string | null } {
  // YouTube patterns
  const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
  const youtubeMatch = url.match(youtubeRegex);
  
  if (youtubeMatch) {
    return { platform: 'youtube', id: youtubeMatch[1] };
  }

  // Vimeo patterns
  const vimeoRegex = /(?:vimeo\.com\/)([0-9]+)/;
  const vimeoMatch = url.match(vimeoRegex);
  
  if (vimeoMatch) {
    return { platform: 'vimeo', id: vimeoMatch[1] };
  }

  return { platform: null, id: null };
}

/**
 * Generate embed URL from video URL
 */
export function getVideoEmbedUrl(url: string): string | null {
  const { platform, id } = extractVideoId(url);
  
  if (!platform || !id) {
    return null;
  }

  switch (platform) {
    case 'youtube':
      return `https://www.youtube.com/embed/${id}`;
    case 'vimeo':
      return `https://player.vimeo.com/video/${id}`;
    default:
      return null;
  }
}

/**
 * Validate if a string is a valid URL
 */
export function isValidUrl(string: string): boolean {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}