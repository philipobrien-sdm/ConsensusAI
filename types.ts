export interface DocumentFile {
  name: string;
  content: string; // Extracted text content or JSON string for spreadsheets
  type: 'main' | 'comments' | 'priorities';
}

export interface ParsedComment {
  id: string;
  quote: string; // The text content the comment refers to
  comment: string;
  author?: string;
  priority?: string;
}

export interface AnalysisScores {
  alignment: number; // 1-10
  stakeholderAcceptability: number; // 1-10
  authorAcceptability: number; // 1-10
}

export interface AnalysisResult {
  markdown: string;
  scores?: AnalysisScores;
  timestamp: number;
}

export interface StakeholderProfile {
  id: string;
  name: string;
  role: string;
  priorities: string[];
  concerns: string[];
}

export type AnalysisMode = 'analyze' | 'review' | 'rewrite';

export interface HistoryItem {
  id: string;
  timestamp: number;
  mode: AnalysisMode;
  selectedText: string;
  userInput: string;
  result: AnalysisResult;
  contextComment?: ParsedComment | null;
}

export interface AppState {
  mainDoc: DocumentFile | null;
  commentsDoc: DocumentFile | null;
  prioritiesDoc: DocumentFile | null;
  stakeholders: StakeholderProfile[];
  isStakeholderModalOpen: boolean;
  selectedText: string;
  activeComment: ParsedComment | null; // Track if a specific comment block is active
  isProcessing: boolean;
  result: AnalysisResult | null;
  history: HistoryItem[];
}
