import React from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableItem } from './SortableItem';
import { BlockRenderer } from './BlockRenderer';
import { PageBuilderBlock, DraggedBlock } from '../types';
import { Plus } from 'lucide-react';

interface BlockCanvasProps {
  blocks: PageBuilderBlock[];
  selectedBlockId: string | null;
  onBlocksChange: (blocks: PageBuilderBlock[]) => void;
  onBlockSelect: (blockId: string | null) => void;
  onOpenBlockToolbar: () => void;
}

export const BlockCanvas: React.FC<BlockCanvasProps> = ({
  blocks,
  selectedBlockId,
  onBlocksChange,
  onBlockSelect,
  onOpenBlockToolbar,
}) => {
  const [draggedBlock, setDraggedBlock] = React.useState<DraggedBlock | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const block = blocks.find(b => b.id === active.id);
    if (block) {
      setDraggedBlock({
        id: block.id,
        type: block.type,
        isNew: false,
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setDraggedBlock(null);
      return;
    }

    const activeIndex = blocks.findIndex(block => block.id === active.id);
    const overIndex = blocks.findIndex(block => block.id === over.id);

    if (activeIndex !== overIndex) {
      const newBlocks = arrayMove(blocks, activeIndex, overIndex);
      onBlocksChange(newBlocks);
    }

    setDraggedBlock(null);
  };

  const handleBlockClick = (blockId: string) => {
    onBlockSelect(blockId === selectedBlockId ? null : blockId);
  };

  const handleDeleteBlock = (blockId: string) => {
    const newBlocks = blocks.filter(block => block.id !== blockId);
    onBlocksChange(newBlocks);
    
    if (selectedBlockId === blockId) {
      onBlockSelect(null);
    }
  };

  return (
    <div className="flex-1 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white shadow-sm rounded-lg">
          {/* Canvas Header */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">Page Builder Canvas</h2>
              <button
                onClick={onOpenBlockToolbar}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Block
              </button>
            </div>
          </div>

          {/* Canvas Content */}
          <div className="p-6">
            {blocks.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Plus className="w-12 h-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No blocks yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Start building your page by adding some blocks.
                </p>
                <button
                  onClick={onOpenBlockToolbar}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Block
                </button>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={blocks.map(block => block.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4">
                    {blocks.map((block) => (
                      <SortableItem
                        key={block.id}
                        id={block.id}
                        isSelected={selectedBlockId === block.id}
                        onSelect={() => handleBlockClick(block.id)}
                        onDelete={() => handleDeleteBlock(block.id)}
                      >
                        <BlockRenderer block={block} />
                      </SortableItem>
                    ))}
                  </div>
                </SortableContext>

                <DragOverlay>
                  {draggedBlock && (
                    <div className="opacity-50 transform rotate-2">
                      <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-lg">
                        <div className="text-sm font-medium text-gray-600 capitalize">
                          {draggedBlock.type.replace('_', ' ')} Block
                        </div>
                      </div>
                    </div>
                  )}
                </DragOverlay>
              </DndContext>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};