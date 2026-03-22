# Resume Intelligence Suite

Resume Intelligence Suite is a modern web application designed to help job seekers optimize their resumes for Applicant Tracking Systems (ATS) and generate tailored resumes using AI.

## Features

- **ATS Scorer**: Upload your resume and paste a job description to get an instant ATS compatibility score. The tool identifies missing keywords and actionable skill gaps to help you improve your chances of landing an interview.
- **AI Generator**: Input your base profile and a target job description, and the AI will generate a tailored, professional resume in real-time. The generated resume is fully editable and can be exported as a PDF.
- **Dark Mode**: Toggle between light and dark modes for a comfortable viewing experience.
- **Recent Parses**: Keep track of your recent resume analyses with a built-in history feature.

## Technologies Used

- **Frontend**: HTML, Tailwind CSS, JavaScript
- **Build Tool**: Vite
- **AI Integration**: Google Gemini API (`@google/genai`)
- **PDF Generation**: `html2pdf.js`, `pdfjs-dist`
- **Icons**: SVG icons (Tailwind/Heroicons style)

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- A Google Gemini API Key

### Installation

1. Clone the repository or download the source code.
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure

- `index.html`: The main HTML file containing the application's structure and UI.
- `src/main.js`: The core JavaScript file handling logic, state, and API interactions.
- `src/index.css`: The global CSS file, including Tailwind CSS imports and custom styles.
- `tailwind.config.js`: Tailwind CSS configuration file.
- `vite.config.js`: Vite configuration file.

## Usage

1. **ATS Scorer**:
   - Navigate to the "ATS Scorer" module.
   - Upload your resume (PDF, DOCX, or TXT).
   - Paste the target job description.
   - Click "Analyze Resume Match" to view your score, missing keywords, and actionable insights.

2. **AI Generator**:
   - Navigate to the "AI Generator" module.
   - Enter your base profile (experience, skills, education).
   - Paste the target job description.
   - Click "Generate Tailored Resume" to see the AI-generated resume.
   - Edit the generated resume directly in the preview area if needed.
   - Click "Export to PDF" to download the final resume.

## Maintainability & Scalability

The codebase is structured to be modular and easy to maintain. The UI is built with Tailwind CSS utility classes, making it simple to adjust styles without writing custom CSS. The JavaScript logic is separated into distinct functions for initialization, event handling, and API interactions.

To add new modules or features, you can extend the existing HTML structure and add corresponding logic in `src/main.js`. The AI integration is centralized, making it easy to swap models or adjust prompts as needed.
