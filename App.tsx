import React from 'react';
import { Editor } from './components/Editor';
import { MOCK_REFERENCES } from './constants';
import { BookOpen, Github, ExternalLink } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      
      {/* Sidebar References Panel */}
      <aside className="w-full md:w-72 bg-white border-r border-gray-200 flex flex-col h-auto md:h-screen shadow-sm z-10">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-2 text-indigo-600">
             <BookOpen size={24} strokeWidth={2.5} />
             <h1 className="font-bold text-xl tracking-tight text-gray-900">SmartCite</h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">AI-Powered Research Editor</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Available References</h2>
          <div className="space-y-3">
            {MOCK_REFERENCES.map((ref) => (
              <div key={ref.id} className="group bg-gray-50 hover:bg-blue-50 border border-transparent hover:border-blue-200 p-3 rounded-lg transition-all duration-200">
                <div className="flex items-start justify-between mb-1">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold bg-gray-200 text-gray-600 group-hover:bg-blue-200 group-hover:text-blue-700">
                    {ref.id}
                  </span>
                  <a href={ref.url} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-blue-600">
                    <ExternalLink size={12} />
                  </a>
                </div>
                <h3 className="text-sm font-medium text-gray-900 leading-snug mb-1 group-hover:text-blue-900">
                  {ref.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <img 
                    src={`https://www.google.com/s2/favicons?domain=${ref.url}&sz=32`} 
                    className="w-3 h-3 opacity-60"
                    alt=""
                  />
                  <span>{ref.sourceName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50">
           <div className="text-xs text-gray-400 flex justify-center items-center gap-1">
              <span>Built with Tiptap & Tailwind</span>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 flex flex-col items-center justify-start overflow-hidden relative">
        <div className="w-full max-w-4xl mb-6">
             <div className="flex justify-between items-end mb-2 px-1">
                <h2 className="text-2xl font-bold text-gray-800">Drafting Canvas</h2>
                <span className="text-sm text-gray-500">Type <code className="bg-gray-200 px-1 rounded text-gray-700">[1]</code> to cite</span>
             </div>
             <Editor />
        </div>
      </main>
    </div>
  );
}
