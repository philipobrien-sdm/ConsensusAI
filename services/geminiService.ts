import { GoogleGenAI } from "@google/genai";
import { DocumentFile, AnalysisMode, AnalysisScores, StakeholderProfile } from "../types";

const getSystemInstruction = () => `
You are an expert Stakeholder Management Consultant and Technical Writer. 
Your goal is to ensure documents are aligned with project goals, business strategy, and are acceptable to all relevant stakeholders.

You will be provided with:
1. A segment of text from a main document (The "Target Text").
2. Context from the Main Document.
3. (Optional) Stakeholder Comments/Feedback history.
4. (Optional) A Structured Stakeholder Analysis (Roles, Priorities, Concerns).

Your output must be professional, objective, and constructive. Use Markdown formatting.

CRITICAL INSTRUCTION:
At the very end of your response, you MUST provide a JSON block representing the scoring of the text/rewrite.
The format must be exactly:
\`\`\`json
{
  "alignment": <number 1-10>,
  "stakeholderAcceptability": <number 1-10>,
  "authorAcceptability": <number 1-10>
}
\`\`\`
1 = Critical Failure, 10 = Perfect Alignment.
`;

const buildPrompt = (
  mode: AnalysisMode,
  selectedText: string,
  mainDoc: DocumentFile | null,
  commentsDoc: DocumentFile | null,
  prioritiesDoc: DocumentFile | null,
  stakeholders: StakeholderProfile[],
  userInput?: string
) => {
  let prompt = `### CONTEXT DOCUMENTS\n\n`;

  // Prefer structured stakeholder data if available, otherwise fallback to raw priorities doc
  if (stakeholders.length > 0) {
    prompt += `#### STAKEHOLDER PROFILES (Derived from Strategy):\n`;
    prompt += JSON.stringify(stakeholders, null, 2) + `\n\n`;
  } else if (prioritiesDoc) {
    prompt += `#### STAKEHOLDER PRIORITIES & GOALS:\n${prioritiesDoc.content.substring(0, 10000)}\n\n`;
  } else {
    prompt += `#### STAKEHOLDER PRIORITIES:\n(No specific priorities document provided. Infer standard business stakeholder expectations.)\n\n`;
  }

  if (commentsDoc) {
    prompt += `#### EXISTING STAKEHOLDER COMMENTS/LOG:\n${commentsDoc.content.substring(0, 10000)}\n\n`;
  }

  if (mainDoc) {
    prompt += `#### MAIN DOCUMENT CONTEXT (Excerpt):\n${mainDoc.content.substring(0, 5000)}...\n\n`;
  }

  prompt += `\n### TARGET TEXT SELECTION\n"${selectedText}"\n\n`;

  prompt += `### TASK INSTRUCTIONS\n`;

  switch (mode) {
    case 'analyze':
      prompt += `
      Analyze the "Target Text" for alignment with stakeholder expectations.
      1. Identify potential points of friction based on the profiles and comments provided.
      2. Highlight areas that are well-aligned.
      3. Provide rationale for your scores.
      `;
      break;

    case 'review':
      prompt += `
      The user has proposed a rewrite for the "Target Text".
      
      USER PROPOSED REWRITE:
      "${userInput}"

      Analyze this rewrite:
      1. Does it improve alignment with stakeholder priorities compared to the original?
      2. Does it address any known concerns found in the Comments Log or Stakeholder Profiles?
      3. Is the tone appropriate?
      4. Will other stakeholders likely accept this change?
      `;
      break;

    case 'rewrite':
      prompt += `
      Rewrite the "Target Text" to better satisfy stakeholder goals.
      
      SPECIFIC USER INSTRUCTION (Optional): "${userInput || 'Improve stakeholder alignment'}"

      1. Provide a rewritten version of the text.
      2. Explain *why* you made these changes referencing specific stakeholder names or priorities if applicable.
      3. Assess the acceptability of this new version.
      `;
      break;
  }

  return prompt;
};

export const extractStakeholders = async (text: string): Promise<StakeholderProfile[]> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelId = "gemini-2.5-flash";

  const prompt = `
  Analyze the following document text and extract a list of key stakeholders.
  For each stakeholder, identify:
  1. Name/Group Name
  2. Role/Function
  3. Key Priorities (List of strings)
  4. Potential Concerns/Friction Points (List of strings)

  Return ONLY a raw JSON array of objects. Do not include markdown formatting like \`\`\`json.
  Format:
  [
    {
      "id": "unique_string",
      "name": "Name",
      "role": "Role",
      "priorities": ["p1", "p2"],
      "concerns": ["c1", "c2"]
    }
  ]

  DOCUMENT TEXT:
  ${text.substring(0, 30000)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: { temperature: 0.1 }
    });
    
    const cleanText = response.text?.replace(/```json/g, '').replace(/```/g, '').trim() || "[]";
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Stakeholder extraction failed", error);
    return [];
  }
};

export const runAnalysis = async (
  mode: AnalysisMode,
  selectedText: string,
  state: {
    mainDoc: DocumentFile | null;
    commentsDoc: DocumentFile | null;
    prioritiesDoc: DocumentFile | null;
    stakeholders: StakeholderProfile[];
  },
  userInput?: string
): Promise<{ markdown: string; scores?: AnalysisScores }> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelId = "gemini-2.5-flash"; 

  const prompt = buildPrompt(mode, selectedText, state.mainDoc, state.commentsDoc, state.prioritiesDoc, state.stakeholders, userInput);

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(),
        temperature: 0.4,
      },
    });

    const rawText = response.text || "No analysis generated.";
    
    // Extract JSON block
    let markdown = rawText;
    let scores: AnalysisScores | undefined;

    const jsonMatch = rawText.match(/```json\s*(\{[\s\S]*?\})\s*```/);
    if (jsonMatch && jsonMatch[1]) {
        try {
            scores = JSON.parse(jsonMatch[1]);
            // Remove the JSON block from the markdown display
            markdown = rawText.replace(jsonMatch[0], '').trim();
        } catch (e) {
            console.warn("Failed to parse scores JSON", e);
        }
    }

    return { markdown, scores };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to communicate with AI.");
  }
};
