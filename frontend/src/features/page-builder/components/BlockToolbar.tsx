import React from 'react';
import { X, Plus } from 'lucide-react';
import { BlockTemplate, PageBuilderBlock } from '../types';
import { blockTemplates } from '../config/blockTemplates';
import { createDefaultBlock } from '../utils/blockHelpers';

interface BlockToolbarProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBlock: (block: PageBuilderBlock) => void;
}

export const BlockToolbar: React.FC<BlockToolbarProps> = ({
  isOpen,
  onClose,
  onAddBlock,
}) => {
  const handleAddBlock = (template: BlockTemplate) => {
    const newBlock = createDefaultBlock(template.type);
    onAddBlock(newBlock);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-25 z-40"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed top-0 right-0 w-80 h-full bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Add Block</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-3">
            {blockTemplates.map((template) => (
              <BlockToolbarItem
                key={template.type}
                template={template}
                onAdd={() => handleAddBlock(template)}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4">
          <p className="text-sm text-gray-500">
            Click on any block type above to add it to your page.
          </p>
        </div>
      </div>
    </>
  );
};

interface BlockToolbarItemProps {
  template: BlockTemplate;
  onAdd: () => void;
}

const BlockToolbarItem: React.FC<BlockToolbarItemProps> = ({
  template,
  onAdd,
}) => {
  return (
    <button
      onClick={onAdd}
      className="w-full flex items-start space-x-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-left group"
    >
      <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-md flex items-center justify-center group-hover:bg-blue-100">
        <Plus className="w-4 h-4 text-gray-600 group-hover:text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-900 mb-1">
          {template.label}
        </div>
        <div className="text-xs text-gray-500">
          {template.description}
        </div>
      </div>
      <div className="flex-shrink-0">
        <Plus className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
      </div>
    </button>
  );
};