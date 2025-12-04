import React, { useRef, useEffect, useMemo, useState } from 'react';
import { DocumentFile, ParsedComment, HistoryItem } from '../types';
import { MessageSquare, User, AlertCircle, ArrowRight, Search, History, Filter, Bot, PanelLeftOpen } from 'lucide-react';

interface TextDisplayProps {
  mainDoc: DocumentFile | null;
  commentsDoc: DocumentFile | null;
  activeComment: ParsedComment | null;
  history: HistoryItem[];
  onSelectionChange: (text: string, commentContext?: ParsedComment) => void;
  isAgentPanelOpen: boolean;
  onOpenAgentPanel: () => void;
  isFilePanelOpen: boolean;
  onOpenFilePanel: () => void;
}

export const TextDisplay: React.FC<TextDisplayProps> = ({ 
  mainDoc, 
  commentsDoc, 
  activeComment, 
  history,
  onSelectionChange,
  isAgentPanelOpen,
  onOpenAgentPanel,
  isFilePanelOpen,
  onOpenFilePanel
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [filterText, setFilterText] = useState('');
  const [filterAuthor, setFilterAuthor] = useState('All');

  // Parse comments from the commentsDoc (JSON string)
  const parsedComments: ParsedComment[] = useMemo(() => {
    if (!commentsDoc) return [];
    try {
      const rawData = JSON.parse(commentsDoc.content);
      if (!Array.isArray(rawData)) return [];
      
      return rawData.map((row: any, index: number) => {
        // Fuzzy key matching for Excel columns
        const keys = Object.keys(row);
        const findKey = (search: string) => keys.find(k => k.toLowerCase().includes(search));
        
        const quote = row[findKey('text') || findKey('quote') || findKey('context') || ''] || '';
        const comment = row[findKey('comment') || findKey('feedback') || findKey('note') || ''] || 'No content';
        const author = row[findKey('author') || findKey('stakeholder') || findKey('who') || ''] || 'Unknown';
        const priority = row[findKey('priority') || findKey('status') || ''] || 'Normal';

        return {
          id: row.id || `cmt-${index}`,
          quote: String(quote).trim(),
          comment: String(comment),
          author: String(author),
          priority: String(priority)
        };
      }).filter(c => c.quote.length > 0); 
    } catch (e) {
      console.error("Failed to parse comments", e);
      return [];
    }
  }, [commentsDoc]);

  // Derived state: Unique Authors
  const authors = useMemo(() => {
      const unique = new Set(parsedComments.map(c => c.author));
      return ['All', ...Array.from(unique)];
  }, [parsedComments]);

  // Derived state: Filtered Comments
  const filteredComments = useMemo(() => {
      return parsedComments.filter(cmt => {
          const matchesText = cmt.comment.toLowerCase().includes(filterText.toLowerCase()) || 
                              cmt.quote.toLowerCase().includes(filterText.toLowerCase());
          const matchesAuthor = filterAuthor === 'All' || cmt.author === filterAuthor;
          return matchesText && matchesAuthor;
      });
  }, [parsedComments, filterText, filterAuthor]);

  // Effect: Scroll to active comment when it changes
  useEffect(() => {
      if (activeComment && contentRef.current) {
         // We do the scroll here, but the highlighting is handled in the render phase
         const allParagraphs = Array.from(contentRef.current.querySelectorAll('p'));
         for (const p of allParagraphs) {
            if (p.textContent?.includes(activeComment.quote)) {
                p.scrollIntoView({ behavior: 'smooth', block: 'center' });
                break;
            }
         }
      }
  }, [activeComment]);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      onSelectionChange(selection.toString());
    }
  };

  const handleCommentClick = (parsedComment: ParsedComment) => {
    onSelectionChange(parsedComment.quote, parsedComment);
  };

  // Render content with persistent highlighting
  const formattedContent = useMemo(() => {
    if (!mainDoc) return null;
    
    return mainDoc.content.split('\n').map((line, i) => {
        if (line.trim().length === 0) return null;

        let className = "mb-4 leading-relaxed text-slate-700 transition-all duration-300 rounded px-1 -mx-1 border-l-4 border-transparent";
        
        // Persistent Highlight Logic
        if (activeComment && line.includes(activeComment.quote)) {
            className += " bg-yellow-100 border-yellow-400 shadow-sm";
        } else {
            className += " hover:bg-slate-50"; // subtle hover hint
        }

        return <p key={i} className={className}>{line}</p>;
    });
  }, [mainDoc, activeComment]);

  return (
    <div className="flex-1 bg-slate-100/50 h-full overflow-hidden flex flex-row relative">
      
      {/* Main Document Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        <div className="bg-white border-b border-slate-200 p-4 shadow-sm flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
                {!isFilePanelOpen && (
                    <button 
                        onClick={onOpenFilePanel} 
                        className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-blue-600 transition-colors"
                        title="Open File Panel"
                    >
                        <PanelLeftOpen className="w-5 h-5" />
                    </button>
                )}
                <h2 className="font-semibold text-slate-700">Document View</h2>
            </div>
            
            <div className="flex items-center gap-2">
                {mainDoc && <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">{mainDoc.name}</span>}
                {!isAgentPanelOpen && (
                    <button 
                        onClick={onOpenAgentPanel}
                        className="ml-2 flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100 transition-colors"
                    >
                        <Bot className="w-3 h-3" /> Open Assistant
                    </button>
                )}
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 relative scroll-smooth" id="doc-container">
            <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-xl min-h-[800px] p-12 relative">
            {!mainDoc ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 mt-20">
                    <div className="w-16 h-16 border-2 border-dashed border-slate-200 rounded-full flex items-center justify-center mb-4">
                    <span className="text-2xl">📄</span>
                    </div>
                    <p>Upload a Main Document to begin analysis</p>
                </div>
            ) : (
                <div 
                ref={contentRef}
                onMouseUp={handleMouseUp}
                className="prose prose-slate max-w-none font-serif selection:bg-blue-100 selection:text-blue-900"
                >
                {formattedContent}
                </div>
            )}
            </div>
        </div>
      </div>

      {/* Stakeholder Comments / Pending Changes Sidebar */}
      {parsedComments.length > 0 && (
          <div className="w-96 bg-slate-50 border-l border-slate-200 flex flex-col h-full shadow-inner z-10 shrink-0">
              <div className="p-3 border-b border-slate-200 bg-white/50 backdrop-blur space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-orange-500" />
                        Pending Feedback
                        <span className="bg-slate-200 text-slate-600 text-[10px] px-1.5 py-0.5 rounded-full">{filteredComments.length}</span>
                    </h3>
                  </div>

                  {/* Filters */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="w-3 h-3 absolute left-2 top-2.5 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            className="w-full pl-7 pr-2 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-blue-400"
                        />
                    </div>
                    <div className="relative w-1/3">
                        <select 
                            value={filterAuthor}
                            onChange={(e) => setFilterAuthor(e.target.value)}
                            className="w-full py-1.5 pl-2 pr-6 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-blue-400 appearance-none truncate"
                        >
                            {authors.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                        <Filter className="w-3 h-3 absolute right-2 top-2.5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {filteredComments.map((cmt) => {
                      const isActive = activeComment?.id === cmt.id;
                      const hasHistory = history.some(h => h.contextComment?.id === cmt.id);

                      return (
                        <div 
                            key={cmt.id}
                            onClick={() => handleCommentClick(cmt)}
                            id={`block-${cmt.id}`}
                            className={`
                                p-3 rounded-lg border shadow-sm cursor-pointer transition-all group relative
                                ${isActive ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-400' : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-md'}
                            `}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-1.5">
                                    <User className="w-3 h-3 text-slate-400" />
                                    <span className="text-xs font-semibold text-slate-600 truncate max-w-[140px]">{cmt.author}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    {hasHistory && (
                                        <div title="Has past analysis" className="bg-purple-100 text-purple-600 p-1 rounded-full">
                                            <History className="w-3 h-3" />
                                        </div>
                                    )}
                                    {cmt.priority.toLowerCase().includes('high') && (
                                        <AlertCircle className="w-3 h-3 text-red-500" />
                                    )}
                                </div>
                            </div>
                            
                            <p className="text-sm text-slate-800 mb-2 line-clamp-3 leading-snug">{cmt.comment}</p>
                            
                            <div className={`
                                p-2 rounded border text-xs italic line-clamp-2 border-l-2 pl-2
                                ${isActive ? 'bg-blue-100/50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-100 text-slate-500'}
                            `}>
                                "{cmt.quote}"
                            </div>

                            <div className={`mt-2 flex justify-end transition-opacity ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                <span className="text-[10px] text-blue-600 font-medium flex items-center">
                                    {isActive ? 'Active' : 'Select'} <ArrowRight className="w-3 h-3 ml-1" />
                                </span>
                            </div>
                        </div>
                      );
                  })}
                  {filteredComments.length === 0 && (
                      <div className="text-center text-slate-400 py-10">
                          <p className="text-sm">No comments found matching filters.</p>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};
