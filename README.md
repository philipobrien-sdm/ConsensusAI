# Consensus AI

**Consensus AI** is a stakeholder-sensitive text rewriting and analysis tool designed for technical writers, policy makers, and product owners. It acts as an intelligent editorial assistant that helps align documentation with complex stakeholder expectations, strategic priorities, and specific feedback logs using Google's Gemini API.

<img width="1000" height="400" alt="Consensus_AI main screen" src="https://github.com/user-attachments/assets/1d0b62b1-afd1-4fbc-ac1e-0a0144749318" />

<img width="600" height="400" alt="Consensus_AI AI feedback" src="https://github.com/user-attachments/assets/00bd7b0a-bf9c-4002-93e6-658c5f831d81" />


## 🌟 Core Functionality

### 1. Context-Aware Ingestion
Consensus AI doesn't just read your text; it understands the project environment.
*   **Main Document:** Parsing of `.docx` and `.txt` files to display your working draft.
*   **Feedback Logs:** Ingestion of Excel (`.xlsx`) comment logs. The app fuzzy-matches column headers to extract feedback, authors, and priorities.
*   **Strategic Context:** Analysis of strategy documents to infer high-level goals.

### 2. Automated Stakeholder Profiling
You don't need to manually input every concern.
*   **AI Extraction:** Upload a strategy document, and the AI will automatically identify key stakeholders, their roles, their top priorities, and potential friction points.
*   **Profile Management:** View, edit, and manually add stakeholder profiles in a dedicated modal to fine-tune the AI's understanding of your audience.

### 3. Smart Analysis Modes
The **Assistant Panel** offers three distinct ways to interact with your text:
*   **🔍 Analyze Alignment:** Highlights potential friction points in selected text based on the active stakeholder profiles. It checks for tone, strategic consistency, and specific policy conflicts.
*   **✍️ AI Rewrite:** Generates alternative phrasing for selected text. You can provide specific instructions (e.g., "Make this acceptable to the Finance team") to guide the generation.
*   **⚖️ Review My Rewrite:** Have you written a new version yourself? Paste it into the tool, and the AI will score it for stakeholder acceptability before you finalize it.

### 4. Interactive Feedback Loop
*   **Comment Linking:** Extracted comments are displayed in a sidebar. Clicking a comment automatically scrolls to and highlights the relevant text in the document.
*   **Contextual Analysis:** When analyzing text associated with a specific comment, the AI takes that specific feedback into account, ensuring the rewrite directly addresses the stakeholder's note.

### 5. Alignment Scoring
Every interaction provides a quantifiable assessment (1-10) on three metrics:
*   **Strategic Alignment:** Does this text serve the project goals?
*   **Stakeholder Acceptability:** Will the identified groups approve this?
*   **Author Acceptability:** Does it maintain the original intent and professional standard?

### 6. Session & Reporting
*   **Demo Mode:** instantly load a mock "City Pedestrianization Project" with pre-populated stakeholders and feedback to explore the app's capabilities.
*   **Session Persistence:** Save your entire workspace (documents, profiles, analysis history) as a JSON file.
*   **HTML Reporting:** Export a formatted report of all analysis sessions and decisions for audit trails or team reviews.

## 🛠️ How It Works

1.  **Initialize Project:**
    *   Click **"Load Demo Project"** to see an example, OR
    *   Upload your own **Main Document**, **Stakeholder Comments** (.xlsx), and **Strategy Doc**.
2.  **Refine Context:**
    *   The app extracts stakeholders from your strategy doc. Open the **Stakeholder Profile** modal to verify or tweak these personas.
3.  **Interact:**
    *   **Select text** in the main document view.
    *   The **Assistant Panel** opens automatically.
    *   Select an action (**Analyze**, **Review**, or **Rewrite**).
4.  **Iterate:**
    *   View the AI's feedback and scores.
    *   If using **AI Rewrite**, read the rationale provided for the changes.
5.  **Export:**
    *   Download an HTML report of your session to share your progress with the team.

## 💻 Installation & Setup

### Prerequisites
*   Node.js (v18 or higher)
*   A Google Gemini API Key (Get one at [aistudio.google.com](https://aistudio.google.com))

### Local Development

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/consensus-ai.git
    cd consensus-ai
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure API Key:**
    *   Create a `.env` file in the root directory.
    *   Add your API key:
        ```env
        API_KEY=your_gemini_api_key_here
        ```
    *   *Note: The app is configured to read `process.env.API_KEY`.*

4.  **Start the application:**
    ```bash
    npm start
    ```
    Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Running on Google AI Studio / Project IDX

1.  **Open Project:** Import this repository into your Project IDX workspace or Google AI Studio environment.
2.  **Environment Secrets:**
    *   Locate the extension or settings for Environment Variables.
    *   Set `API_KEY` to your Google Gemini API Key.
3.  **Install & Run:**
    *   Run `npm install`.
    *   Run `npm start`.
    *   The web preview will launch automatically.

## 🏗️ Tech Stack

*   **Frontend:** React 19, Tailwind CSS
*   **AI Engine:** Google GenAI SDK (`@google/genai`) using Gemini 2.5 Flash
*   **Data Processing:**
    *   `mammoth.js` (DOCX text extraction)
    *   `xlsx` (Excel data parsing)
    *   `jszip` (File structure analysis)
*   **Icons:** Lucide React

## 📄 License

MIT
