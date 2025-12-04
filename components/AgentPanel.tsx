import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, RefreshCw, MessageSquarePlus, BookOpenCheck, ArrowRight, Loader2, Quote, History, Clock, ChevronLeft, X, Maximize2, PanelRightClose } from 'lucide-react';
import { AnalysisMode, AnalysisResult, AppState, HistoryItem, AnalysisScores } from '../types';
import { runAnalysis } from '../services/geminiService';

interface AgentPanelProps {
  selectedText: string;
  appState: AppState;
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalysisResult, mode: AnalysisMode, userInput: string) => void;
  onAnalysisError: () => void;
  onHistoryRestore: (item: HistoryItem) => void;
  onClose: () => void;
}

const ScoreBar: React.FC<{ label: string; score: number }> = ({ label, score }) => {
    const getColor = (s: number) => {
        if (s >= 8) return 'bg-green-500';
        if (s >= 5) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <div className="mb-2">
            <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-medium text-slate-500 uppercase">{label}</span>
                <span className="text-xs font-bold text-slate-700">{score}/10</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-1000 ${getColor(score)}`} 
                    style={{ width: `${score * 10}%` }}
                ></div>
            </div>
        </div>
    );
};

export const AgentPanel: React.FC<AgentPanelProps> = ({ 
  selectedText, 
  appState, 
  onAnalysisStart,
  onAnalysisComplete,
  onAnalysisError,
  onHistoryRestore,
  onClose
}) => {
  const [userInput, setUserInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [modalItem, setModalItem] = useState<HistoryItem | null>(null);
  
  // Reset inputs when selection changes, but keep userInput if we are just refining
  useEffect(() => {
    setUserInput('');
  }, [selectedText]);

  const handleAction = async (mode: AnalysisMode) => {
    if (!appState.mainDoc || !selectedText) {
        alert("Please select text from the document first.");
        return;
    }

    onAnalysisStart();
    try {
      let contextInput = userInput;
      if (appState.activeComment && mode === 'analyze') {
         contextInput += `\n\nContext from Stakeholder Comment: "${appState.activeComment.comment}" by ${appState.activeComment.author}`;
      }

      const { markdown, scores } = await runAnalysis(
        mode,
        selectedText,
        {
          mainDoc: appState.mainDoc,
          commentsDoc: appState.commentsDoc,
          prioritiesDoc: appState.prioritiesDoc,
          stakeholders: appState.stakeholders
        },
        contextInput
      );
      
      onAnalysisComplete({ markdown, scores, timestamp: Date.now() }, mode, userInput);
    } catch (e) {
      console.error(e);
      onAnalysisError();
    }
  };

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-64 text-slate-400 p-8 text-center border-2 border-dashed border-slate-100 rounded-xl m-4">
      <Bot className="w-10 h-10 mb-3 text-slate-300" />
      <p className="text-sm font-medium text-slate-600">No text selected</p>
      <p className="text-xs mt-1">Highlight a section in the document or click a feedback block to analyze.</p>
    </div>
  );

  const renderScoring = (scores?: AnalysisScores) => {
      if (!scores) return null;
      return (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
              <ScoreBar label="Doc Goals Alignment" score={scores.alignment} />
              <ScoreBar label="Stakeholder Acceptability" score={scores.stakeholderAcceptability} />
              <ScoreBar label="Author Acceptability" score={scores.authorAcceptability} />
          </div>
      );
  };

  const renderControls = () => (
    <div className="p-4 space-y-4">
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-900 mb-4 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
            <Quote className="w-3 h-3 text-blue-400" />
            <p className="font-semibold text-xs text-blue-500 uppercase tracking-wide">Target Text</p>
        </div>
        <p className="italic line-clamp-4 leading-relaxed text-slate-700">"{selectedText}"</p>
        
        {appState.activeComment && (
            <div className="mt-3 pt-2 border-t border-blue-200">
                <p className="text-xs font-semibold text-blue-600 mb-1">Focus Comment ({appState.activeComment.author}):</p>
                <p className="text-xs text-blue-800 bg-blue-100/50 p-2 rounded">"{appState.activeComment.comment}"</p>
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {/* Option A: Analyze */}
        <button
          onClick={() => handleAction('analyze')}
          disabled={appState.isProcessing}
          className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-400 hover:shadow-md transition-all text-left relative overflow-hidden"
        >
          <div className="flex items-center gap-3 relative z-10">
            <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Analyze Alignment</h3>
              <p className="text-xs text-slate-500">
                {appState.activeComment ? "Check against this specific feedback" : "Check against all stakeholder expectations"}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 relative z-10" />
        </button>

        {/* Option B: Review User Rewrite */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3 mb-3">
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                    <MessageSquarePlus className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-semibold text-slate-800">Review My Rewrite</h3>
                    <p className="text-xs text-slate-500">Analyze your version for acceptability</p>
                </div>
            </div>
            <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Paste or type your proposed rewrite here..."
                className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none mb-3 resize-none h-24 font-mono text-xs"
            />
             <button
                onClick={() => handleAction('review')}
                disabled={appState.isProcessing || !userInput.trim()}
                className="w-full py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                Check Acceptability
            </button>
        </div>

        {/* Option C: AI Rewrite */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3 mb-3">
                <div className="bg-green-100 p-2 rounded-lg text-green-600">
                    <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-semibold text-slate-800">AI Rewrite</h3>
                    <p className="text-xs text-slate-500">Generate a stakeholder-safe version</p>
                </div>
            </div>
            <input 
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Optional instruction (e.g. 'Make it softer')"
                className="w-full text-sm p-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none mb-3"
            />
             <button
                onClick={() => handleAction('rewrite')}
                disabled={appState.isProcessing}
                className="w-full py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                Generate Rewrite
            </button>
        </div>
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="flex flex-col h-full bg-slate-50">
        <div className="p-4 border-b border-slate-200 flex items-center gap-2 bg-white sticky top-0 z-10">
            <button 
                onClick={() => setShowHistory(false)}
                className="p-1 hover:bg-slate-100 rounded-full"
            >
                <ChevronLeft className="w-5 h-5 text-slate-500" />
            </button>
            <h3 className="font-bold text-slate-700">Analysis History</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {appState.history.length === 0 ? (
                <div className="text-center text-slate-400 mt-10">
                    <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No history yet</p>
                </div>
            ) : (
                appState.history.map((item) => (
                    <div 
                        key={item.id} 
                        className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all group"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                item.mode === 'rewrite' ? 'bg-green-100 text-green-700' : 
                                item.mode === 'review' ? 'bg-orange-100 text-orange-700' : 
                                'bg-purple-100 text-purple-700'
                            }`}>
                                {item.mode}
                            </span>
                             <button 
                                onClick={(e) => { e.stopPropagation(); setModalItem(item); }}
                                className="text-slate-400 hover:text-blue-500 p-1"
                                title="Open Full View"
                            >
                                <Maximize2 className="w-3 h-3" />
                            </button>
                        </div>
                        <div 
                            onClick={() => {
                                onHistoryRestore(item);
                                setShowHistory(false);
                            }}
                            className="cursor-pointer"
                        >
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 mb-2">
                                <Clock className="w-3 h-3" />
                                {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                            <p className="text-xs text-slate-600 line-clamp-2 italic mb-2 border-l-2 border-slate-200 pl-2">
                                "{item.selectedText}"
                            </p>
                            {item.contextComment && (
                                <div className="flex items-center gap-1 mb-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                    <span className="text-[10px] text-slate-500">Linked to comment by {item.contextComment.author}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] text-blue-500">Click to restore context</span>
                                {item.result.scores && (
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 rounded-full bg-green-400" title={`Alignment: ${item.result.scores.alignment}`}></div>
                                        <div className="w-2 h-2 rounded-full bg-yellow-400" title={`Stakeholder: ${item.result.scores.stakeholderAcceptability}`}></div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    </div>
  );

  return (
    <div className="w-[450px] bg-slate-50 border-l border-slate-200 h-full flex flex-col shadow-xl z-20 relative">
      
      {/* Modal for Full History View */}
      {modalItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-8 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div className="flex items-center gap-3">
                         <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${
                                modalItem.mode === 'rewrite' ? 'bg-green-100 text-green-700' : 
                                modalItem.mode === 'review' ? 'bg-orange-100 text-orange-700' : 
                                'bg-purple-100 text-purple-700'
                            }`}>
                                {modalItem.mode} Analysis
                            </span>
                        <span className="text-xs text-slate-400">{new Date(modalItem.timestamp).toLocaleString()}</span>
                    </div>
                    <button onClick={() => setModalItem(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-8 flex gap-8">
                    <div className="flex-1">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Results</h4>
                        {renderScoring(modalItem.result.scores)}
                        <div className="prose prose-slate max-w-none">
                            <ReactMarkdown>{modalItem.result.markdown}</ReactMarkdown>
                        </div>
                    </div>
                    <div className="w-80 border-l border-slate-100 pl-8 shrink-0">
                         <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Context</h4>
                         <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm space-y-4">
                            <div>
                                <p className="font-semibold text-slate-700 mb-1">Target Text</p>
                                <p className="italic text-slate-600">"{modalItem.selectedText}"</p>
                            </div>
                            {modalItem.contextComment && (
                                <div>
                                    <p className="font-semibold text-slate-700 mb-1">Linked Comment</p>
                                    <p className="text-slate-600 bg-white p-2 rounded border border-slate-100">{modalItem.contextComment.comment}</p>
                                    <p className="text-xs text-slate-400 mt-1">- {modalItem.contextComment.author}</p>
                                </div>
                            )}
                             <div>
                                <p className="font-semibold text-slate-700 mb-1">Input/Prompt</p>
                                <p className="text-slate-600">{modalItem.userInput || 'Standard analysis'}</p>
                            </div>
                         </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                    <button 
                        onClick={() => {
                            onHistoryRestore(modalItem);
                            setModalItem(null);
                            setShowHistory(false);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                    >
                        Restore This Context
                    </button>
                </div>
            </div>
        </div>
      )}

      {!showHistory ? (
        <>
            <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                    <Bot className="w-5 h-5 text-blue-600" />
                    Stakeholder Assistant
                </h2>
                <div className="flex items-center gap-1">
                    <button 
                        onClick={() => setShowHistory(true)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-blue-600"
                        title="View History"
                    >
                        <History className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-red-600"
                        title="Collapse Panel"
                    >
                        <PanelRightClose className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {!selectedText && !appState.result ? (
                renderEmptyState()
                ) : (
                    <>
                        {selectedText && renderControls()}
                        
                        {appState.result && !appState.isProcessing && (
                            <div className="p-4 bg-white m-4 rounded-xl border border-slate-200 shadow-sm animate-in slide-in-from-bottom-4">
                                <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                        <Bot className="w-3 h-3" /> Analysis Result
                                    </span>
                                    <span className="text-[10px] text-slate-400">{new Date(appState.result.timestamp).toLocaleTimeString()}</span>
                                </div>
                                {renderScoring(appState.result.scores)}
                                <div className="prose prose-sm prose-slate max-w-none prose-headings:text-slate-700 prose-p:text-slate-600">
                                    <ReactMarkdown>{appState.result.markdown}</ReactMarkdown>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {appState.isProcessing && (
                    <div className="p-8 flex flex-col items-center justify-center text-slate-500 animate-in fade-in bg-slate-50/80 absolute inset-0 z-30 backdrop-blur-sm">
                        <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center border border-slate-100">
                            <Loader2 className="w-10 h-10 animate-spin mb-3 text-blue-600" />
                            <p className="font-medium text-slate-800">Analyzing Context</p>
                            <p className="text-xs text-slate-500 mt-1">Checking stakeholder priorities...</p>
                        </div>
                    </div>
                )}
            </div>
        </>
      ) : (
          renderHistory()
      )}
    </div>
  );
};
