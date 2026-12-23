import React from 'react';
import { X } from 'lucide-react';
import { PageBuilderBlock, PaddingSize } from '../types';
import { blockConfigs } from '../config/blockConfigs';
import { ImageUploader } from '@/shared/components/ui/ImageUploader';

interface BlockConfigPanelProps {
  block: PageBuilderBlock | null;
  onClose: () => void;
  onUpdateBlock: (updatedBlock: PageBuilderBlock) => void;
}

export const BlockConfigPanel: React.FC<BlockConfigPanelProps> = ({
  block,
  onClose,
  onUpdateBlock,
}) => {
  const [formData, setFormData] = React.useState<any>(block?.props || {});

  React.useEffect(() => {
    if (block) {
      setFormData({ ...block.props });
    }
  }, [block]);

  if (!block) return null;

  const config = blockConfigs.find(c => c.type === block.type);
  if (!config) return null;

  const handleFieldChange = (key: string, value: any) => {
    const newFormData = { ...formData, [key]: value };
    setFormData(newFormData);
    
    // Update block immediately for live preview
    onUpdateBlock({
      ...block,
      props: newFormData,
    });
  };

  const paddingOptions: Array<{ value: PaddingSize; label: string }> = [
    { value: 'none', label: 'None' },
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-25 z-40"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed top-0 right-0 w-96 h-full bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            {config.label} Settings
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {config.fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>

              {field.type === 'text' && (
                <input
                  type="text"
                  value={formData[field.key] || ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              )}

              {field.type === 'textarea' && (
                <textarea
                  value={formData[field.key] || ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              )}

              {field.type === 'select' && (
                <select
                  value={formData[field.key] || ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}

              {field.type === 'number' && (
                <input
                  type="number"
                  value={formData[field.key] || ''}
                  onChange={(e) => handleFieldChange(field.key, parseInt(e.target.value) || 0)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              )}

              {field.type === 'url' && (
                <input
                  type="url"
                  value={formData[field.key] || ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              )}

              {field.type === 'media' && (
                <ImageUploader
                  value={formData[field.key] && Number(formData[field.key]) > 0 ? Number(formData[field.key]) : null}
                  onChange={(id) => handleFieldChange(field.key, id)}
                />
              )}

              {field.type === 'media-multi' && (
                <ImageUploader
                  multiple
                  values={Array.isArray(formData[field.key]) ? formData[field.key] : []}
                  onChangeMultiple={(ids) => handleFieldChange(field.key, ids)}
                />
              )}

              {field.type === 'rich-text' && (
                <div>
                  <textarea
                    value={formData[field.key] || ''}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    HTML content (rich text editor to be implemented)
                  </p>
                </div>
              )}
            </div>
          ))}

          {/* Padding Control - common to most blocks */}
          {block.type !== 'spacer' && (
            <div className="space-y-2 pt-6 border-t border-gray-200">
              <label className="block text-sm font-medium text-gray-700">
                Block Padding
              </label>
              <select
                value={formData.padding || 'medium'}
                onChange={(e) => handleFieldChange('padding', e.target.value as PaddingSize)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                {paddingOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
    </>
  );
};