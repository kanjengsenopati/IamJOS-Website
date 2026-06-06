import React from 'react';
import { CardsGridBlockProps } from '../types';
import { getPaddingClass, getGridClass } from '../utils/blockHelpers';
import { cn } from '../../../shared/utils/cn';
import { ImageIcon } from 'lucide-react';

interface CardsGridBlockComponentProps extends CardsGridBlockProps {
  isPreview?: boolean;
}

export const CardsGridBlock: React.FC<CardsGridBlockComponentProps> = ({
  columns,
  cards,
  padding,
  isPreview = false,
}) => {
  if (cards.length === 0) {
    return (
      <div className={cn('max-w-6xl mx-auto px-4', getPaddingClass(padding))}>
        <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <div className="w-12 h-12 text-gray-400 mx-auto mb-4">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No cards added</p>
          <p className="text-gray-400 text-sm mt-2">Add cards to create a grid</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('max-w-6xl mx-auto px-4', getPaddingClass(padding))}>
      <div className={cn('grid gap-6', getGridClass(columns))}>
        {cards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Card Image */}
            <div className="aspect-w-16 aspect-h-9 bg-gray-200">
              {card.media_id ? (
                <img
                  src={`/api/media/${card.media_id}`}
                  alt={card.title}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>

            {/* Card Content */}
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {card.title}
              </h3>
              
              <p className="text-gray-600 mb-4">
                {card.body}
              </p>

              {card.cta_label && (
                <div>
                  {isPreview ? (
                    <span className="inline-block px-4 py-2 bg-blue-600 text-white font-medium rounded cursor-not-allowed">
                      {card.cta_label}
                    </span>
                  ) : (
                    <a
                      href={card.cta_url}
                      className="inline-block px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors"
                    >
                      {card.cta_label}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};