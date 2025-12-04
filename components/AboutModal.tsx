import React from 'react';
import { X, FileText, FileSpreadsheet, AlertCircle, Bot, History, Users, ArrowRight } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const steps = [
    {
      icon: <FileText className="w-5 h-5 text-blue-600" />,
      title: "1. Upload Documents",
      desc: "Start by uploading your Main Document (.docx). Optionally, upload a Stakeholder Comments log (.xlsx) and a Strategy/Priorities document (.docx) to give the AI context."
    },
    {
      icon: <Users className="w-5 h-5 text-purple-600" />,
      title: "2. Understand Stakeholders",
      desc: "The app automatically extracts stakeholder profiles (Roles, Priorities, Concerns) from your Strategy document. You can view and edit these in the Stakeholder Modal."
    },
    {
      icon: <Bot className="w-5 h-5 text-green-600" />,
      title: "3. Analyze & Rewrite",
      desc: "Highlight any text in the document view. Use the Agent Panel to analyze its alignment with stakeholder goals or generate a rewrite that resolves specific friction points."
    },
    {
      icon: <History className="w-5 h-5 text-orange-600" />,
      title: "4. Track & Export",
      desc: "Review past analyses in the History tab. Save your session state (including extracted profiles and comments) as a JSON file to resume work later."
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-serif">C</span>
              Consensus AI
            </h2>
            <p className="text-sm text-slate-500 mt-1">Stakeholder Alignment & Technical Writing Assistant</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8">
            <div className="prose prose-slate prose-sm max-w-none mb-8">
                <p className="lead text-slate-600">
                    Consensus AI helps technical writers and project managers align documentation with complex stakeholder expectations. 
                    It uses AI to cross-reference your text against feedback logs and strategic priorities to ensure every sentence lands correctly.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {steps.map((step, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors">
                        <div className="mb-3 bg-white w-10 h-10 rounded-lg shadow-sm flex items-center justify-center border border-slate-100">
                            {step.icon}
                        </div>
                        <h3 className="font-bold text-slate-800 mb-1">{step.title}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                    </div>
                ))}
            </div>

            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <h4 className="font-bold text-blue-900 text-sm mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Pro Tip:
                </h4>
                <p className="text-xs text-blue-800">
                    You can click on any "Pending Feedback" block in the sidebar to automatically highlight the relevant text in the document and load the comment context into the AI Agent.
                </p>
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button 
                onClick={onClose}
                className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
            >
                Get Started <ArrowRight className="w-4 h-4" />
            </button>
        </div>

      </div>
    </div>
  );
};
