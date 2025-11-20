import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useEditor, EditorContent, Node, ReactNodeViewRenderer, InputRule, Editor as TiptapEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { mergeAttributes } from '@tiptap/core';
import { CitationNode } from './CitationNode';
import { 
  Bold, Italic, Strikethrough, Heading1, Heading2, Wand2, Loader2
} from 'lucide-react';
import { INITIAL_CONTENT } from '../constants';
import { generateDraftWithCitations } from '../services/geminiService';

/* --------------------------------------------------------------------------------
   Content Transformation Pipe
   -------------------------------------------------------------------------------- */

/**
 * Transforms raw HTML/Text content by replacing citation patterns like [1] or [1, 2]
 * with the specific HTML structure required by the Tiptap CitationExtension.
 */
const transformContent = (content: string): string => {
  // Regex looks for brackets containing numbers and commas, e.g., [1], [1, 2], [3, 5]
  return content.replace(/\[([0-9,\s]+)\]/g, (match, group) => {
    try {
      const ids = group
        .split(',')
        .map((s: string) => parseInt(s.trim(), 10))
        .filter((n: number) => !isNaN(n));
      
      if (ids.length === 0) return match;
      
      // Return the HTML structure that CitationExtension.parseHTML() looks for
      return `<span data-type="citation" data-ids="${JSON.stringify(ids)}"></span>`;
    } catch (e) {
      console.warn('Failed to parse citation match:', match, e);
      return match;
    }
  });
};

/* --------------------------------------------------------------------------------
   Custom Citation Extension
   -------------------------------------------------------------------------------- */

const CitationExtension = Node.create({
  name: 'citation',
  group: 'inline',
  inline: true,
  atom: true,

  addAttributes() {
    return {
      ids: {
        default: [],
        parseHTML: (element) => {
            try {
                return JSON.parse(element.getAttribute('data-ids') || '[]');
            } catch {
                return [];
            }
        },
        renderHTML: (attributes) => {
          return { 'data-ids': JSON.stringify(attributes.ids) };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-type="citation"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes, { 'data-type': 'citation' })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CitationNode);
  },

  addInputRules() {
    return [
      new InputRule({
        find: /\[([0-9,\s]+)\]$/,
        handler: ({ state, range, match }) => {
          const ids = match[1]
            .split(',')
            .map((s) => parseInt(s.trim(), 10))
            .filter((n) => !isNaN(n));

          if (ids.length > 0) {
            const { tr } = state;
            tr.replaceWith(range.from, range.to, this.type.create({ ids }));
          }
        },
      }),
    ];
  },
});

/* --------------------------------------------------------------------------------
   Custom Floating Menu Component (No External Dependency)
   -------------------------------------------------------------------------------- */

interface FloatingMenuProps {
  editor: TiptapEditor;
}

const CustomFloatingMenu: React.FC<FloatingMenuProps> = ({ editor }) => {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    const updatePosition = () => {
      const { selection } = editor.state;
      const isSelectionEmpty = selection.empty;

      if (isSelectionEmpty) {
        setPosition(null);
        return;
      }

      // Calculate position based on selection coordinates
      const { from, to } = selection;
      const start = editor.view.coordsAtPos(from);
      const end = editor.view.coordsAtPos(to);
      
      // Position centered above the selection
      const left = (start.left + end.left) / 2;
      const top = start.top - 10; // 10px gap

      setPosition({ top, left });
    };

    editor.on('selectionUpdate', updatePosition);
    editor.on('blur', updatePosition);
    editor.on('focus', updatePosition);

    return () => {
      editor.off('selectionUpdate', updatePosition);
      editor.off('blur', updatePosition);
      editor.off('focus', updatePosition);
    };
  }, [editor]);

  if (!position) return null;

  return createPortal(
    <div 
      className="fixed flex items-center gap-1 p-1 bg-gray-900/90 backdrop-blur text-white rounded-full shadow-xl z-[9999] animate-in fade-in zoom-in-95 duration-150"
      style={{ 
        top: position.top, 
        left: position.left,
        transform: 'translate(-50%, -100%)' 
      }}
      onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
    >
      <button 
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`p-1.5 rounded-full hover:bg-gray-700 transition-colors ${editor.isActive('bold') ? 'bg-blue-600 text-white' : 'text-gray-300'}`}
        title="Bold"
      >
        <Bold size={14} />
      </button>
      <button 
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`p-1.5 rounded-full hover:bg-gray-700 transition-colors ${editor.isActive('italic') ? 'bg-blue-600 text-white' : 'text-gray-300'}`}
        title="Italic"
      >
        <Italic size={14} />
      </button>
      <button 
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={`p-1.5 rounded-full hover:bg-gray-700 transition-colors ${editor.isActive('strike') ? 'bg-blue-600 text-white' : 'text-gray-300'}`}
        title="Strike"
      >
        <Strikethrough size={14} />
      </button>
      <div className="w-px h-3 bg-gray-700 mx-1" />
      <button 
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`p-1.5 rounded-full hover:bg-gray-700 transition-colors ${editor.isActive('heading', { level: 1 }) ? 'bg-blue-600 text-white' : 'text-gray-300'}`}
        title="H1"
      >
        <Heading1 size={14} />
      </button>
      <button 
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`p-1.5 rounded-full hover:bg-gray-700 transition-colors ${editor.isActive('heading', { level: 2 }) ? 'bg-blue-600 text-white' : 'text-gray-300'}`}
        title="H2"
      >
        <Heading2 size={14} />
      </button>
    </div>,
    document.body
  );
};

/* --------------------------------------------------------------------------------
   Main Editor Component
   -------------------------------------------------------------------------------- */

export const Editor: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [promptTopic, setPromptTopic] = useState("");
  const [showPromptInput, setShowPromptInput] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
         heading: { levels: [1, 2, 3] }
      }),
      Placeholder.configure({
        placeholder: 'Start writing... Type [1] to add a citation...',
      }),
      CitationExtension,
    ],
    // CRITICAL: Apply transformation to INITIAL_CONTENT so existing text like [1]
    // becomes a citation node immediately on load.
    content: transformContent(INITIAL_CONTENT),
    editorProps: {
      attributes: {
        class: 'prose prose-lg prose-slate max-w-none focus:outline-none min-h-[300px] px-12 py-8 pb-32 prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-p:leading-relaxed',
      },
    },
  });

  const handleGenerate = async () => {
    if (!promptTopic.trim() || !editor) return;
    
    setIsGenerating(true);
    setShowPromptInput(false);
    
    try {
      const rawHtml = await generateDraftWithCitations(promptTopic);
      // Apply transformation to AI content before insertion
      const processedHtml = transformContent(rawHtml);
      editor.chain().focus().insertContent(processedHtml).run();
      setPromptTopic("");
    } catch (e) {
      console.error(e);
      alert("Failed to generate content. Please check the console.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="relative w-full max-w-4xl mx-auto flex flex-col h-[calc(100vh-4rem)]">
      
      {/* Floating Menu rendered via Portal */}
      <CustomFloatingMenu editor={editor} />

      {/* Header / AI Actions (Minimal) */}
      <div className="flex justify-end items-center px-4 py-2 gap-2 mb-2">
           <div className="relative">
              {showPromptInput && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-white shadow-2xl rounded-xl border border-gray-200 p-3 animate-in slide-in-from-top-2 z-50">
                      <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-bold text-gray-600 uppercase">Gemini 2.5 Flash</label>
                          <button onClick={() => setShowPromptInput(false)} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
                      </div>
                      <div className="flex gap-2">
                          <input 
                              autoFocus
                              type="text" 
                              value={promptTopic}
                              onChange={(e) => setPromptTopic(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                              placeholder="E.g. History of Roman Architecture..."
                              className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                          />
                          <button 
                              onClick={handleGenerate}
                              className="bg-blue-600 text-white rounded-lg px-3 py-2 hover:bg-blue-700 transition-colors text-sm font-medium"
                          >
                              Go
                          </button>
                      </div>
                  </div>
              )}
              <button 
                  onClick={() => setShowPromptInput(!showPromptInput)}
                  disabled={isGenerating}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm border ${
                      isGenerating 
                      ? 'bg-blue-50 text-blue-500 border-blue-200 cursor-wait' 
                      : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600 hover:shadow-md'
                  }`}
              >
                  {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                  {isGenerating ? 'Writing...' : 'AI Assist'}
              </button>
           </div>
      </div>

      {/* Main Editor Container */}
      <div className="flex-1 bg-white shadow-xl rounded-xl border border-gray-200 overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-y-auto scroll-smooth custom-scrollbar">
             <EditorContent editor={editor} />
        </div>
        
        {/* Minimal Footer */}
        <div className="bg-gray-50 border-t border-gray-100 p-3 px-6 flex justify-between items-center text-xs text-gray-400 font-medium uppercase tracking-wider">
          <span>{editor.storage.characterCount?.words?.() ?? 0} words</span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            <span>Saved</span>
          </div>
        </div>
      </div>

    </div>
  );
};