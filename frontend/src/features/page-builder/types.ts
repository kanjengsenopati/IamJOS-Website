/**
 * Page Builder Block Types and Interfaces
 * 
 * Defines the JSON schema for builder_layout column and TypeScript types
 * for the drag-and-drop page builder system.
 */

// ─── Base Block Structure ────────────────────────────────────────────────────

export type PaddingSize = 'none' | 'small' | 'medium' | 'large';

export interface BaseBlockProps {
  padding: PaddingSize;
}

export interface BaseBlock {
  id: string;
  type: BlockType;
}

// ─── Block Types ─────────────────────────────────────────────────────────────

export type BlockType = 
  | 'hero' 
  | 'text' 
  | 'image' 
  | 'gallery' 
  | 'cta' 
  | 'two_column' 
  | 'cards_grid' 
  | 'video_embed' 
  | 'spacer';

// ─── Hero Block ─────────────────────────────────────────────────────────────

export interface HeroBlockProps extends BaseBlockProps {
  title: string;
  subtitle: string;
  cta_label: string;
  cta_url: string;
  bg_image_id: number | null;
}

export interface HeroBlock extends BaseBlock {
  type: 'hero';
  props: HeroBlockProps;
}

// ─── Text Block ─────────────────────────────────────────────────────────────

export interface TextBlockProps extends BaseBlockProps {
  content: string; // HTML rich text
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  props: TextBlockProps;
}

// ─── Image Block ────────────────────────────────────────────────────────────

export interface ImageBlockProps extends BaseBlockProps {
  media_id: number;
  alt: string;
  caption: string;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  props: ImageBlockProps;
}

// ─── Gallery Block ──────────────────────────────────────────────────────────

export interface GalleryBlockProps extends BaseBlockProps {
  media_ids: number[];
  columns: 2 | 3 | 4;
}

export interface GalleryBlock extends BaseBlock {
  type: 'gallery';
  props: GalleryBlockProps;
}

// ─── CTA Block ──────────────────────────────────────────────────────────────

export interface CtaBlockProps extends BaseBlockProps {
  label: string;
  url: string;
  style: 'primary' | 'secondary' | 'outline';
  align: 'left' | 'center' | 'right';
}

export interface CtaBlock extends BaseBlock {
  type: 'cta';
  props: CtaBlockProps;
}

// ─── Two Column Block ───────────────────────────────────────────────────────

export interface TwoColumnBlockProps extends BaseBlockProps {
  left_content: string; // HTML
  right_content: string; // HTML
  split: '50-50' | '60-40' | '40-60';
}

export interface TwoColumnBlock extends BaseBlock {
  type: 'two_column';
  props: TwoColumnBlockProps;
}

// ─── Cards Grid Block ───────────────────────────────────────────────────────

export interface CardItem {
  media_id: number | null;
  title: string;
  body: string;
  cta_label: string;
  cta_url: string;
}

export interface CardsGridBlockProps extends BaseBlockProps {
  columns: 2 | 3 | 4;
  cards: CardItem[];
}

export interface CardsGridBlock extends BaseBlock {
  type: 'cards_grid';
  props: CardsGridBlockProps;
}

// ─── Video Embed Block ──────────────────────────────────────────────────────

export interface VideoEmbedBlockProps extends BaseBlockProps {
  url: string; // YouTube or Vimeo URL
  caption: string;
}

export interface VideoEmbedBlock extends BaseBlock {
  type: 'video_embed';
  props: VideoEmbedBlockProps;
}

// ─── Spacer Block ───────────────────────────────────────────────────────────

export interface SpacerBlockProps {
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export interface SpacerBlock extends BaseBlock {
  type: 'spacer';
  props: SpacerBlockProps;
}

// ─── Union Types ────────────────────────────────────────────────────────────

export type PageBuilderBlock = 
  | HeroBlock
  | TextBlock
  | ImageBlock
  | GalleryBlock
  | CtaBlock
  | TwoColumnBlock
  | CardsGridBlock
  | VideoEmbedBlock
  | SpacerBlock;

// ─── Page Builder Layout Schema ─────────────────────────────────────────────

export interface PageBuilderLayout {
  version: number;
  blocks: PageBuilderBlock[];
}

// ─── Block Template/Factory Types ───────────────────────────────────────────

export interface BlockTemplate {
  type: BlockType;
  label: string;
  description: string;
  icon: string; // Lucide icon name
  defaultProps: any; // Props with sensible defaults
}

// ─── Configuration Panel Types ──────────────────────────────────────────────

export interface BlockConfigField {
  key: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'media' | 'media-multi' | 'rich-text' | 'url';
  label: string;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  required?: boolean;
}

export interface BlockConfig {
  type: BlockType;
  label: string;
  fields: BlockConfigField[];
}

// ─── Drag and Drop Types ────────────────────────────────────────────────────

export interface DraggedBlock {
  id: string;
  type: BlockType;
  isNew?: boolean;
}

export interface DropResult {
  sourceIndex: number;
  destinationIndex: number;
  draggedBlock: DraggedBlock;
}