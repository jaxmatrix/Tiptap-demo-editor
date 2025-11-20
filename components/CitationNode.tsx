import React, { useState } from 'react';
import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { MOCK_REFERENCES } from '../constants';
import { Reference } from '../types';
import { ExternalLink } from 'lucide-react';

export const CitationNode: React.FC<NodeViewProps> = ({ node, selected }) => {
  const ids = node.attrs.ids || [];
  const [hovered, setHovered] = useState(false);

  // Resolve references from the IDs
  const resolvedRefs = ids
    .map((id: number) => MOCK_REFERENCES.find(r => r.id === id))
    .filter((r: Reference | undefined): r is Reference => !!r);

  // Helper to get safe favicon URL using hostname
  const getFavicon = (urlStr: string) => {
    try {
      const url = new URL(urlStr);
      // Using a slightly larger size (128) ensures better quality when scaled down
      return `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=128`;
    } catch (e) {
      return '';
    }
  };

  // Fallback if reference doesn't exist
  if (resolvedRefs.length === 0) {
    return (
      <NodeViewWrapper as="span" className="inline-block align-middle mx-0.5 select-none">
        <span className="text-red-500 font-bold text-xs bg-red-50 border border-red-200 px-1 rounded">
          ?
        </span>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper as="span" className="inline-flex items-center align-middle mx-1 relative select-none leading-none">
      {/* Badge Container */}
      <span 
        className={`inline-flex items-center transition-all duration-200 ${selected ? 'ring-2 ring-blue-400 rounded-full' : ''}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ verticalAlign: 'middle' }}
      >
        {resolvedRefs.map((ref, index) => (
          <span 
            key={ref.id}
            className="relative inline-flex items-center justify-center w-5 h-5 rounded-full border border-white bg-white shadow-sm overflow-hidden hover:z-50 transition-transform hover:-translate-y-1 hover:scale-110"
            style={{ 
              marginLeft: index === 0 ? 0 : '-8px', // Negative margin for overlap
              zIndex: 30 - index 
            }}
          >
            <img 
              src={getFavicon(ref.url)}
              alt={ref.sourceName}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback logic: hide image, show ID number
                const img = e.target as HTMLImageElement;
                img.style.display = 'none';
                const parent = img.parentElement;
                if (parent) {
                    parent.classList.add('bg-gray-100');
                    parent.innerHTML = `<span class="text-[9px] font-bold text-gray-500 select-none">${ref.id}</span>`;
                }
              }}
            />
          </span>
        ))}
      </span>

      {/* Tooltip Popup */}
      {hovered && (
        <span 
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 z-[9999] overflow-hidden text-left"
          contentEditable={false}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
           <div className="bg-gray-50 px-3 py-2 border-b border-gray-100 flex justify-between items-center">
             <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                {resolvedRefs.length} Source{resolvedRefs.length !== 1 && 's'}
             </span>
          </div>
          <div className="max-h-60 overflow-y-auto p-1">
            {resolvedRefs.map((ref) => (
              <a 
                key={ref.id} 
                href={ref.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors group no-underline"
              >
                 <div className="w-7 h-7 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
                     <img 
                        src={getFavicon(ref.url)}
                        className="w-4 h-4 object-contain"
                        alt=""
                     />
                 </div>
                 <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-gray-800 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
                        {ref.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-[10px] text-gray-500 truncate">{ref.sourceName}</p>
                        <span className="text-gray-300 text-[8px]">•</span>
                        <p className="text-[10px] text-gray-400">{ref.year}</p>
                    </div>
                 </div>
                 <ExternalLink size={12} className="text-gray-300 group-hover:text-blue-400 mt-1" />
              </a>
            ))}
          </div>
           {/* Arrow */}
           <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border-b border-r border-gray-200 transform rotate-45"></span>
        </span>
      )}
    </NodeViewWrapper>
  );
};