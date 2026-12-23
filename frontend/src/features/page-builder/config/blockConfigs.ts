import { BlockConfig } from '../types';

export const blockConfigs: BlockConfig[] = [
  {
    type: 'hero',
    label: 'Hero Section',
    fields: [
      {
        key: 'title',
        type: 'text',
        label: 'Title',
        placeholder: 'Enter hero title...',
        required: true,
      },
      {
        key: 'subtitle',
        type: 'textarea',
        label: 'Subtitle',
        placeholder: 'Enter hero subtitle...',
      },
      {
        key: 'cta_label',
        type: 'text',
        label: 'Button Label',
        placeholder: 'e.g., Get Started',
      },
      {
        key: 'cta_url',
        type: 'url',
        label: 'Button URL',
        placeholder: 'https://...',
      },
      {
        key: 'bg_image_id',
        type: 'media',
        label: 'Background Image',
      },
    ],
  },
  {
    type: 'text',
    label: 'Text Block',
    fields: [
      {
        key: 'content',
        type: 'rich-text',
        label: 'Content',
        placeholder: 'Enter your text content...',
        required: true,
      },
    ],
  },
  {
    type: 'image',
    label: 'Image',
    fields: [
      {
        key: 'media_id',
        type: 'media',
        label: 'Image',
        required: true,
      },
      {
        key: 'alt',
        type: 'text',
        label: 'Alt Text',
        placeholder: 'Describe the image...',
        required: true,
      },
      {
        key: 'caption',
        type: 'text',
        label: 'Caption',
        placeholder: 'Optional image caption...',
      },
    ],
  },
  {
    type: 'gallery',
    label: 'Gallery',
    fields: [
      {
        key: 'media_ids',
        type: 'media-multi',
        label: 'Gallery Images',
        required: true,
      },
      {
        key: 'columns',
        type: 'select',
        label: 'Columns',
        options: [
          { value: '2', label: '2 Columns' },
          { value: '3', label: '3 Columns' },
          { value: '4', label: '4 Columns' },
        ],
      },
    ],
  },
  {
    type: 'cta',
    label: 'Call to Action',
    fields: [
      {
        key: 'label',
        type: 'text',
        label: 'Button Label',
        placeholder: 'e.g., Learn More',
        required: true,
      },
      {
        key: 'url',
        type: 'url',
        label: 'Button URL',
        placeholder: 'https://...',
        required: true,
      },
      {
        key: 'style',
        type: 'select',
        label: 'Button Style',
        options: [
          { value: 'primary', label: 'Primary' },
          { value: 'secondary', label: 'Secondary' },
          { value: 'outline', label: 'Outline' },
        ],
      },
      {
        key: 'align',
        type: 'select',
        label: 'Alignment',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ],
      },
    ],
  },
  {
    type: 'two_column',
    label: 'Two Columns',
    fields: [
      {
        key: 'left_content',
        type: 'rich-text',
        label: 'Left Column Content',
        placeholder: 'Enter left column content...',
        required: true,
      },
      {
        key: 'right_content',
        type: 'rich-text',
        label: 'Right Column Content',
        placeholder: 'Enter right column content...',
        required: true,
      },
      {
        key: 'split',
        type: 'select',
        label: 'Column Split',
        options: [
          { value: '50-50', label: '50% - 50%' },
          { value: '60-40', label: '60% - 40%' },
          { value: '40-60', label: '40% - 60%' },
        ],
      },
    ],
  },
  {
    type: 'cards_grid',
    label: 'Cards Grid',
    fields: [
      {
        key: 'columns',
        type: 'select',
        label: 'Columns',
        options: [
          { value: '2', label: '2 Columns' },
          { value: '3', label: '3 Columns' },
          { value: '4', label: '4 Columns' },
        ],
      },
    ],
  },
  {
    type: 'video_embed',
    label: 'Video Embed',
    fields: [
      {
        key: 'url',
        type: 'url',
        label: 'Video URL',
        placeholder: 'YouTube or Vimeo URL...',
        required: true,
      },
      {
        key: 'caption',
        type: 'text',
        label: 'Caption',
        placeholder: 'Optional video caption...',
      },
    ],
  },
  {
    type: 'spacer',
    label: 'Spacer',
    fields: [
      {
        key: 'size',
        type: 'select',
        label: 'Spacer Size',
        options: [
          { value: 'xs', label: 'Extra Small' },
          { value: 'sm', label: 'Small' },
          { value: 'md', label: 'Medium' },
          { value: 'lg', label: 'Large' },
          { value: 'xl', label: 'Extra Large' },
        ],
      },
    ],
  },
];