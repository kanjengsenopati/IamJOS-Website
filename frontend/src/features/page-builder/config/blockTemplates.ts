import { BlockTemplate } from '../types';

export const blockTemplates: BlockTemplate[] = [
  {
    type: 'hero',
    label: 'Hero Section',
    description: 'Large banner with title, subtitle, and call-to-action',
    icon: 'Monitor',
    defaultProps: {
      title: 'Welcome to Our Website',
      subtitle: 'Create amazing experiences with our powerful platform',
      cta_label: 'Get Started',
      cta_url: '#',
      bg_image_id: null,
      padding: 'large',
    },
  },
  {
    type: 'text',
    label: 'Text Block',
    description: 'Rich text content with formatting options',
    icon: 'Type',
    defaultProps: {
      content: '<p>Add your text content here. You can use <strong>bold</strong>, <em>italic</em>, and other formatting.</p>',
      padding: 'medium',
    },
  },
  {
    type: 'image',
    label: 'Single Image',
    description: 'Display a single image with optional caption',
    icon: 'Image',
    defaultProps: {
      media_id: 0,
      alt: 'Image description',
      caption: '',
      padding: 'medium',
    },
  },
  {
    type: 'gallery',
    label: 'Image Gallery',
    description: 'Grid of multiple images',
    icon: 'Images',
    defaultProps: {
      media_ids: [],
      columns: 3,
      padding: 'medium',
    },
  },
  {
    type: 'cta',
    label: 'Call to Action',
    description: 'Prominent button to drive user action',
    icon: 'MousePointer',
    defaultProps: {
      label: 'Click Here',
      url: '#',
      style: 'primary',
      align: 'center',
      padding: 'medium',
    },
  },
  {
    type: 'two_column',
    label: 'Two Columns',
    description: 'Side-by-side content areas',
    icon: 'Columns',
    defaultProps: {
      left_content: '<p>Left column content goes here.</p>',
      right_content: '<p>Right column content goes here.</p>',
      split: '50-50',
      padding: 'medium',
    },
  },
  {
    type: 'cards_grid',
    label: 'Cards Grid',
    description: 'Grid of cards with images and text',
    icon: 'Grid3x3',
    defaultProps: {
      columns: 3,
      cards: [
        {
          media_id: null,
          title: 'Card 1',
          body: 'Card description goes here.',
          cta_label: 'Learn More',
          cta_url: '#',
        },
        {
          media_id: null,
          title: 'Card 2',
          body: 'Card description goes here.',
          cta_label: 'Learn More',
          cta_url: '#',
        },
        {
          media_id: null,
          title: 'Card 3',
          body: 'Card description goes here.',
          cta_label: 'Learn More',
          cta_url: '#',
        },
      ],
      padding: 'medium',
    },
  },
  {
    type: 'video_embed',
    label: 'Video Embed',
    description: 'YouTube or Vimeo video player',
    icon: 'Play',
    defaultProps: {
      url: '',
      caption: '',
      padding: 'medium',
    },
  },
  {
    type: 'spacer',
    label: 'Spacer',
    description: 'Add vertical spacing between sections',
    icon: 'Minus',
    defaultProps: {
      size: 'md',
    },
  },
];