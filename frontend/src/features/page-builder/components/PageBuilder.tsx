import React from 'react';
import { PageBuilderLayout, PageBuilderBlock } from '../types';
import { BlockCanvas } from './BlockCanvas';
import { BlockToolbar } from './BlockToolbar';
import { BlockConfigPanel } from './BlockConfigPanel';

interface PageBuilderProps {
  layout: PageBuilderLayout | null;
  onChange: (layout: PageBuilderLayout) => void;
}

export const PageBuilder: React.FC<PageBuilderProps> = ({
  layout,
  onChange,
}) => {
  const [selectedBlockId, setSelectedBlockId] = React.useState<string | null>(null);
  const [isToolbarOpen, setIsToolbarOpen] = React.useState(false);

  // Initialize with empty layout if none provided
  const currentLayout: PageBuilderLayout = layout || {
    version: 1,
    blocks: [],
  };

  const selectedBlock = currentLayout.blocks.find(b => b.id === selectedBlockId) || null;

  const handleBlocksChange = (newBlocks: PageBuilderBlock[]) => {
    const newLayout: PageBuilderLayout = {
      ...currentLayout,
      blocks: newBlocks,
    };
    onChange(newLayout);
  };

  const handleAddBlock = (newBlock: PageBuilderBlock) => {
    const newBlocks = [...currentLayout.blocks, newBlock];
    handleBlocksChange(newBlocks);
    
    // Select the newly added block
    setSelectedBlockId(newBlock.id);
  };

  const handleUpdateBlock = (updatedBlock: PageBuilderBlock) => {
    const newBlocks = currentLayout.blocks.map(block => 
      block.id === updatedBlock.id ? updatedBlock : block
    );
    handleBlocksChange(newBlocks);
  };

  const handleBlockSelect = (blockId: string | null) => {
    setSelectedBlockId(blockId);
  };

  const handleCloseConfig = () => {
    setSelectedBlockId(null);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Main Canvas Area */}
      <BlockCanvas
        blocks={currentLayout.blocks}
        selectedBlockId={selectedBlockId}
        onBlocksChange={handleBlocksChange}
        onBlockSelect={handleBlockSelect}
        onOpenBlockToolbar={() => setIsToolbarOpen(true)}
      />

      {/* Block Toolbar (Add Block Sidebar) */}
      <BlockToolbar
        isOpen={isToolbarOpen}
        onClose={() => setIsToolbarOpen(false)}
        onAddBlock={handleAddBlock}
      />

      {/* Block Configuration Panel */}
      <BlockConfigPanel
        block={selectedBlock}
        onClose={handleCloseConfig}
        onUpdateBlock={handleUpdateBlock}
      />
    </div>
  );
};