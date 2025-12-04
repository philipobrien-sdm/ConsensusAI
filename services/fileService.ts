import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { ParsedComment } from '../types';

interface FileParseResult {
  content: string;
  extractedComments?: ParsedComment[];
}

const extractCommentsFromDocx = async (arrayBuffer: ArrayBuffer): Promise<ParsedComment[]> => {
  const comments: ParsedComment[] = [];
  
  try {
    const zip = await JSZip.loadAsync(arrayBuffer);
    const documentXml = await zip.file("word/document.xml")?.async("string");
    const commentsXml = await zip.file("word/comments.xml")?.async("string");
    
    if (!documentXml) return [];

    const parser = new DOMParser();
    const docDom = parser.parseFromString(documentXml, "application/xml");
    
    // 1. Parse Comments Data (if exists)
    const commentDataMap = new Map<string, { author: string, text: string, date: string }>();
    if (commentsXml) {
      const commentsDom = parser.parseFromString(commentsXml, "application/xml");
      const commentNodes = commentsDom.getElementsByTagName("w:comment");
      for (let i = 0; i < commentNodes.length; i++) {
        const node = commentNodes[i];
        const id = node.getAttribute("w:id");
        const author = node.getAttribute("w:author") || "Unknown";
        const date = node.getAttribute("w:date") || "";
        const text = node.textContent || ""; // Simplified text extraction
        if (id) {
          commentDataMap.set(id, { author, text, date });
        }
      }
    }

    // 2. Map Comments to Text Ranges in Document
    // This is a simplified traversal that accumulates text for active comment ranges
    const activeRanges = new Map<string, string>(); // commentId -> accumulatedText
    
    // Helper to traverse text nodes
    const traverse = (node: Node) => {
      if (node.nodeName === "w:commentRangeStart") {
        const id = (node as Element).getAttribute("w:id");
        if (id) activeRanges.set(id, "");
      }
      
      if (node.nodeName === "w:commentRangeEnd") {
        const id = (node as Element).getAttribute("w:id");
        if (id && activeRanges.has(id)) {
            const quote = activeRanges.get(id) || "";
            const data = commentDataMap.get(id);
            if (data && quote.trim()) {
                comments.push({
                    id: `docx-${id}`,
                    quote: quote.trim(),
                    comment: data.text,
                    author: data.author,
                    priority: "Normal" // Default
                });
            }
            activeRanges.delete(id);
        }
      }

      // Handle Tracked Changes (Insertions)
      if (node.nodeName === "w:ins") {
         const author = (node as Element).getAttribute("w:author") || "Unknown";
         const textContent = node.textContent || "";
         if (textContent.trim()) {
             comments.push({
                 id: `ins-${Math.random().toString(36).substr(2, 9)}`,
                 quote: textContent.trim(),
                 comment: "Tracked Change: Insertion",
                 author: author,
                 priority: "Change"
             });
         }
      }

      if (node.nodeName === "w:t") {
        const text = node.textContent || "";
        // Append text to all active ranges
        for (const id of activeRanges.keys()) {
           activeRanges.set(id, activeRanges.get(id) + text);
        }
      }

      for (let i = 0; i < node.childNodes.length; i++) {
        traverse(node.childNodes[i]);
      }
    };

    traverse(docDom.documentElement);
    
  } catch (e) {
    console.error("Error parsing DOCX structure", e);
  }

  return comments;
};

export const parseFile = async (file: File): Promise<FileParseResult> => {
  const extension = file.name.split('.').pop()?.toLowerCase();

  try {
    if (extension === 'docx') {
      const arrayBuffer = await file.arrayBuffer();
      
      // 1. Get Clean Text for Display
      const textResult = await mammoth.extractRawText({ arrayBuffer });
      
      // 2. Extract Comments & Changes
      const extractedComments = await extractCommentsFromDocx(arrayBuffer);

      return {
          content: textResult.value,
          extractedComments
      };
    } 
    
    if (extension === 'xlsx' || extension === 'xls') {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      // Convert to JSON to keep structure
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      return { content: JSON.stringify(jsonData, null, 2) };
    }

    if (extension === 'txt' || extension === 'md') {
      const text = await file.text();
      return { content: text };
    }

    throw new Error(`Unsupported file type: .${extension}`);
  } catch (error) {
    console.error("Error parsing file", error);
    throw new Error("Failed to parse file content.");
  }
};
