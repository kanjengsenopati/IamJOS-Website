import React from 'react';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Edit3 } from 'lucide-react';
import { cn } from '../../../shared/utils/cn';

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export const SortableItem: React.FC<SortableItemProps> = ({
  id,
  children,
  isSelected,
  onSelect,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative border-2 rounded-lg transition-all duration-200',
        isSelected 
          ? 'border-blue-500 shadow-lg' 
          : 'border-gray-200 hover:border-gray-300',
        isDragging && 'opacity-50'
      )}
    >
      {/* Block Content */}
      <div 
        className="cursor-pointer"
        onClick={onSelect}
      >
        {children}
      </div>

      {/* Control Overlay - appears on hover or when selected */}
      <div 
        className={cn(
          'absolute inset-0 bg-black bg-opacity-5 border-2 border-transparent rounded-lg transition-opacity duration-200',
          'flex items-center justify-center',
          isSelected || 'group-hover:opacity-100 opacity-0'
        )}
      >
        <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2">
          {/* Drag Handle */}
          <button
            {...attributes}
            {...listeners}
            className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing p-1"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          {/* Edit Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="text-gray-400 hover:text-blue-600 p-1"
            title="Edit block"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="text-gray-400 hover:text-red-600 p-1"
            title="Delete block"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute -top-3 left-4 bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">
          Selected
        </div>
      )}
    </div>
  );
};