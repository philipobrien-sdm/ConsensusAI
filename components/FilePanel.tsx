import React, { useRef } from 'react';
import { Upload, FileText, FileSpreadsheet, CheckCircle2, AlertCircle, Save, Users, Settings2, HelpCircle, FileOutput, PanelLeftClose, Sparkles } from 'lucide-react';
import { DocumentFile, ParsedComment } from '../types';
import { parseFile } from '../services/fileService';

interface FilePanelProps {
  onFileLoaded: (file: DocumentFile, extractedComments?: ParsedComment[]) => void;
  mainDoc: DocumentFile | null;
  commentsDoc: DocumentFile | null;
  prioritiesDoc: DocumentFile | null;
  onExportSession: () => void;
  onImportSession: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExportReport: () => void;
  onOpenStakeholderModal: () => void;
  onOpenAbout: () => void;
  onClose: () => void;
  onLoadDemo: () => void;
}

const FileUploadBtn: React.FC<{
  label: string;
  accept: string;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  currentFile: DocumentFile | null;
  icon: React.ReactNode;
}> = ({ label, accept, onFileSelect, currentFile, icon }) => (
  <div className="mb-6">
    <div className="flex justify-between items-center mb-2">
      <label className="text-sm font-semibold text-slate-700 block">{label}</label>
      {currentFile ? (
        <CheckCircle2 className="w-4 h-4 text-green-600" />
      ) : (
        <span className="text-xs text-slate-400 italic">Optional</span>
      )}
    </div>
    
    <div className="relative group">
      <input
        type="file"
        accept={accept}
        onChange={onFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      <div className={`
        border-2 border-dashed rounded-lg p-4 flex items-center justify-center gap-3 transition-colors
        ${currentFile ? 'border-green-200 bg-green-50' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'}
      `}>
        <div className={currentFile ? 'text-green-600' : 'text-slate-400'}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm truncate ${currentFile ? 'text-green-800 font-medium' : 'text-slate-500'}`}>
            {currentFile ? currentFile.name : "Click to upload"}
          </p>
          {!currentFile && (
            <p className="text-xs text-slate-400 mt-0.5">
              {accept.replace(/\./g, '').toUpperCase()} files
            </p>
          )}
        </div>
      </div>
    </div>
  </div>
);

export const FilePanel: React.FC<FilePanelProps> = ({ 
    onFileLoaded, 
    mainDoc, 
    commentsDoc, 
    prioritiesDoc,
    onExportSession,
    onImportSession,
    onExportReport,
    onOpenStakeholderModal,
    onOpenAbout,
    onClose,
    onLoadDemo
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: DocumentFile['type']) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const result = await parseFile(file);
        
        onFileLoaded({
          name: file.name,
          content: result.content,
          type
        }, result.extractedComments);

      } catch (err) {
        console.error(err);
        alert("Failed to read file. Please ensure it is a valid format.");
      }
    }
  };

  return (
    <div className="bg-white border-r border-slate-200 w-80 flex-shrink-0 flex flex-col h-full shadow-sm z-10">
      <div className="p-6 border-b border-slate-100 flex justify-between items-start">
        <div>
            <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-serif">C</span>
            Consensus AI
            </h1>
            <p className="text-xs text-slate-500 mt-2">Stakeholder Alignment Tool</p>
        </div>
        <div className="flex flex-col gap-1">
            <button 
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
                title="Collapse Sidebar"
            >
                <PanelLeftClose className="w-5 h-5" />
            </button>
            <button 
                onClick={onOpenAbout}
                className="text-slate-400 hover:text-blue-500 transition-colors p-1"
                title="About & Guide"
            >
                <HelpCircle className="w-5 h-5" />
            </button>
        </div>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {!mainDoc && !commentsDoc && (
             <div className="mb-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl">
                <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">New Here?</h3>
                <button 
                    onClick={onLoadDemo}
                    className="w-full py-2 bg-white text-blue-600 border border-blue-200 rounded-lg text-sm font-semibold hover:bg-blue-50 hover:border-blue-300 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    Load Demo Project
                </button>
                <p className="text-[10px] text-blue-600/70 mt-2 text-center">Includes policy doc, stakeholder profiles & feedback log.</p>
            </div>
        )}

        <FileUploadBtn
          label="Main Text Document"
          accept=".docx,.txt"
          currentFile={mainDoc}
          icon={<FileText className="w-5 h-5" />}
          onFileSelect={(e) => handleUpload(e, 'main')}
        />

        <div className="my-6 border-t border-slate-100"></div>

        <FileUploadBtn
          label="Stakeholder Comments"
          accept=".xlsx,.xls"
          currentFile={commentsDoc}
          icon={<FileSpreadsheet className="w-5 h-5" />}
          onFileSelect={(e) => handleUpload(e, 'comments')}
        />

        <FileUploadBtn
          label="Priorities & Strategy"
          accept=".docx,.txt"
          currentFile={prioritiesDoc}
          icon={<AlertCircle className="w-5 h-5" />}
          onFileSelect={(e) => handleUpload(e, 'priorities')}
        />
        
        <button 
          onClick={onOpenStakeholderModal}
          className="w-full mt-2 py-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-blue-400 hover:shadow-md transition-all flex items-center justify-center gap-2 group"
        >
          <div className="bg-blue-50 p-1.5 rounded-md group-hover:bg-blue-100 transition-colors">
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700">View Stakeholder Profile</span>
        </button>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Session Management</p>
          <div className="grid grid-cols-2 gap-2 mb-2">
              <button 
                onClick={onExportSession}
                className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-colors group"
              >
                  <Save className="w-4 h-4 text-slate-400 group-hover:text-blue-500 mb-1" />
                  <span className="text-[10px] font-medium text-slate-600">Save JSON</span>
              </button>
              
              <button 
                onClick={() => importInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-colors group"
              >
                  <Upload className="w-4 h-4 text-slate-400 group-hover:text-blue-500 mb-1" />
                  <span className="text-[10px] font-medium text-slate-600">Load JSON</span>
                  <input 
                    ref={importInputRef}
                    type="file" 
                    accept=".json" 
                    onChange={onImportSession}
                    className="hidden" 
                  />
              </button>
          </div>
          <button 
            onClick={onExportReport}
            className="w-full flex items-center justify-center gap-2 p-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors group"
          >
              <FileOutput className="w-4 h-4" />
              <span className="text-xs font-medium">Export HTML Report</span>
          </button>
      </div>
    </div>
  );
};
