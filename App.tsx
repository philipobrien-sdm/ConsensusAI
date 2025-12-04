import React, { useState } from 'react';
import { FilePanel } from './components/FilePanel';
import { TextDisplay } from './components/TextDisplay';
import { AgentPanel } from './components/AgentPanel';
import { StakeholderModal } from './components/StakeholderModal';
import { AboutModal } from './components/AboutModal';
import { AppState, DocumentFile, AnalysisResult, ParsedComment, HistoryItem, AnalysisMode, StakeholderProfile } from './types';
import { extractStakeholders } from './services/geminiService';
import { loadDemoData } from './services/demoData';

export default function App() {
  const [state, setState] = useState<AppState>({
    mainDoc: null,
    commentsDoc: null,
    prioritiesDoc: null,
    stakeholders: [],
    isStakeholderModalOpen: false,
    selectedText: '',
    activeComment: null,
    isProcessing: false,
    result: null,
    history: [],
  });

  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isAgentPanelOpen, setIsAgentPanelOpen] = useState(true);
  const [isFilePanelOpen, setIsFilePanelOpen] = useState(true);

  const handleFileLoaded = async (file: DocumentFile, extractedComments?: ParsedComment[]) => {
    // Optimistic Update
    setState((prev) => {
      const newState = { ...prev };
      
      if (file.type === 'main') {
        newState.mainDoc = file;
        if (extractedComments && extractedComments.length > 0 && !newState.commentsDoc) {
          newState.commentsDoc = {
            name: `${file.name} (Extracted Comments)`,
            content: JSON.stringify(extractedComments),
            type: 'comments'
          };
        }
      }
      
      if (file.type === 'comments') newState.commentsDoc = file;
      if (file.type === 'priorities') newState.prioritiesDoc = file;
      
      return newState;
    });

    // If Priorities Doc uploaded, Trigger AI Extraction
    if (file.type === 'priorities') {
        setState(prev => ({ ...prev, isProcessing: true }));
        try {
            const stakeholders = await extractStakeholders(file.content);
            if (stakeholders.length > 0) {
                setState(prev => ({ 
                    ...prev, 
                    stakeholders, 
                    isStakeholderModalOpen: true, // Auto-open modal to show results
                    isProcessing: false 
                }));
            } else {
                setState(prev => ({ ...prev, isProcessing: false }));
            }
        } catch (e) {
            console.error(e);
            setState(prev => ({ ...prev, isProcessing: false }));
        }
    }
  };

  const handleLoadDemo = () => {
    const demoData = loadDemoData();
    setState(prev => ({
        ...prev,
        ...demoData,
        // Ensure we reset UI states if needed
        isStakeholderModalOpen: false
    }));
  };

  const handleSelectionChange = (text: string, commentContext?: ParsedComment) => {
    setState((prev) => ({
      ...prev,
      selectedText: text,
      activeComment: commentContext || null,
      result: null 
    }));
    // Auto-open assistant when user selects text to perform action
    if (text) {
        setIsAgentPanelOpen(true);
    }
  };

  const handleAnalysisStart = () => {
    setState((prev) => ({ ...prev, isProcessing: true, result: null }));
  };

  const handleAnalysisComplete = (result: AnalysisResult, mode: AnalysisMode, userInput: string) => {
    setState((prev) => {
        const newHistoryItem: HistoryItem = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            mode,
            selectedText: prev.selectedText,
            userInput,
            result,
            contextComment: prev.activeComment
        };
        
        return { 
            ...prev, 
            isProcessing: false, 
            result,
            history: [newHistoryItem, ...prev.history]
        };
    });
  };

  const handleAnalysisError = () => {
    setState((prev) => ({ ...prev, isProcessing: false }));
  };

  const handleHistoryRestore = (item: HistoryItem) => {
      setState((prev) => ({
          ...prev,
          selectedText: item.selectedText,
          result: item.result,
          activeComment: item.contextComment || null
      }));
      setIsAgentPanelOpen(true);
  };

  const handleExportSession = () => {
      const data = JSON.stringify(state);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `consensus-session-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleExportReport = () => {
      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>Consensus AI - Stakeholder Analysis Report</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 40px; color: #334155; background: #f8fafc; }
            h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px; margin-bottom: 30px; }
            .meta { color: #64748b; font-size: 0.9em; margin-bottom: 40px; }
            .entry { border: 1px solid #cbd5e1; border-radius: 12px; padding: 25px; margin-bottom: 30px; background: white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
            .header { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 0.85em; color: #64748b; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; }
            .badge { padding: 4px 10px; border-radius: 20px; font-weight: bold; text-transform: uppercase; font-size: 0.8em; }
            .badge.analyze { background: #f3e8ff; color: #7e22ce; }
            .badge.review { background: #ffedd5; color: #c2410c; }
            .badge.rewrite { background: #dcfce7; color: #15803d; }
            .section { margin-bottom: 20px; }
            .label { font-weight: 700; font-size: 0.75em; text-transform: uppercase; color: #64748b; display: block; margin-bottom: 6px; letter-spacing: 0.05em; }
            .content { background: #f8fafc; padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; line-height: 1.6; }
            .content.target { border-left: 4px solid #3b82f6; font-style: italic; color: #475569; }
            .content.comment { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; }
            .scores { display: flex; gap: 15px; margin-top: 15px; }
            .score { font-size: 0.8em; padding: 5px 12px; background: #f1f5f9; border-radius: 6px; font-weight: 600; color: #475569; border: 1px solid #e2e8f0; }
            .markdown p { margin-bottom: 10px; }
            .markdown strong { color: #0f172a; }
          </style>
        </head>
        <body>
          <h1>Stakeholder Analysis Report</h1>
          <div class="meta">
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p>Total Items Analyzed: ${state.history.length}</p>
          </div>
          
          ${state.history.map(item => `
            <div class="entry">
              <div class="header">
                <span class="badge ${item.mode}">${item.mode}</span>
                <span>${new Date(item.timestamp).toLocaleString()}</span>
              </div>
              
              <div class="section">
                <span class="label">Target Text</span>
                <div class="content target">"${item.selectedText}"</div>
              </div>

              ${item.contextComment ? `
                <div class="section">
                  <span class="label">Stakeholder Feedback Context</span>
                  <div class="content comment">
                    <strong>${item.contextComment.author}:</strong> ${item.contextComment.comment}
                  </div>
                </div>
              ` : ''}

              <div class="section">
                <span class="label">User Instruction / Input</span>
                <div class="content">${item.userInput || '(Standard Analysis)'}</div>
              </div>

              <div class="section">
                <span class="label">AI Analysis Result</span>
                <div class="content markdown">
                  ${item.result.markdown.replace(/\n/g, '<br/>')}
                </div>
                ${item.result.scores ? `
                  <div class="scores">
                     <span class="score">Alignment: ${item.result.scores.alignment}/10</span>
                     <span class="score">Stakeholder Acceptability: ${item.result.scores.stakeholderAcceptability}/10</span>
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </body>
        </html>
      `;
      
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `consensus-report-${new Date().toISOString().split('T')[0]}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleImportSession = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const json = event.target?.result as string;
              const parsedState = JSON.parse(json);
              
              if (parsedState && typeof parsedState === 'object') {
                  // Logic for overwriting stakeholders
                  if (parsedState.stakeholders && parsedState.stakeholders.length > 0 && state.stakeholders.length > 0) {
                      if (!window.confirm("This session file contains stakeholder data. Do you want to overwrite your existing stakeholder profiles?")) {
                          // Keep existing stakeholders
                          parsedState.stakeholders = state.stakeholders;
                      }
                  }

                  setState(parsedState);
              } else {
                  alert("Invalid session file");
              }
          } catch (err) {
              console.error(err);
              alert("Failed to load session");
          }
      };
      reader.readAsText(file);
      e.target.value = '';
  };

  return (
    <div className="flex h-screen w-full bg-slate-100 overflow-hidden">
      {isFilePanelOpen && (
          <FilePanel 
            onFileLoaded={handleFileLoaded}
            mainDoc={state.mainDoc}
            commentsDoc={state.commentsDoc}
            prioritiesDoc={state.prioritiesDoc}
            onExportSession={handleExportSession}
            onImportSession={handleImportSession}
            onExportReport={handleExportReport}
            onOpenStakeholderModal={() => setState(prev => ({ ...prev, isStakeholderModalOpen: true }))}
            onOpenAbout={() => setIsAboutOpen(true)}
            onClose={() => setIsFilePanelOpen(false)}
            onLoadDemo={handleLoadDemo}
          />
      )}
      
      <main className="flex-1 flex overflow-hidden relative">
        <TextDisplay 
          mainDoc={state.mainDoc}
          commentsDoc={state.commentsDoc}
          activeComment={state.activeComment}
          history={state.history}
          onSelectionChange={handleSelectionChange}
          isAgentPanelOpen={isAgentPanelOpen}
          onOpenAgentPanel={() => setIsAgentPanelOpen(true)}
          isFilePanelOpen={isFilePanelOpen}
          onOpenFilePanel={() => setIsFilePanelOpen(true)}
        />
        
        {isAgentPanelOpen && (
            <AgentPanel 
                selectedText={state.selectedText}
                appState={state}
                onAnalysisStart={handleAnalysisStart}
                onAnalysisComplete={handleAnalysisComplete}
                onAnalysisError={handleAnalysisError}
                onHistoryRestore={handleHistoryRestore}
                onClose={() => setIsAgentPanelOpen(false)}
            />
        )}
      </main>

      <StakeholderModal 
        isOpen={state.isStakeholderModalOpen}
        onClose={() => setState(prev => ({ ...prev, isStakeholderModalOpen: false }))}
        stakeholders={state.stakeholders}
        onUpdate={(updated) => setState(prev => ({ ...prev, stakeholders: updated }))}
      />

      <AboutModal 
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
