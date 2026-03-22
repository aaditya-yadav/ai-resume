import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function scoreResumeWithAI(resumeText, jdText) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following resume against the job description.
Provide an ATS score from 0 to 100 based on how well the resume matches the job description's skills and experience requirements.
Identify missing skills, tools, or specific experience keywords (up to 8). Do not include generic words like "role", "responsibilities", "driven". Focus on hard skills and specific domain expertise.
Identify specific skill or experience gaps (up to 3) with a short actionable description.
Extract the job role title from the job description.

Resume:
${resumeText}

Job Description:
${jdText}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER, description: "ATS score from 0 to 100" },
          missingKeywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Missing hard skills, tools, or experience keywords (max 8)"
          },
          skillGaps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Short sentences describing major skill or experience gaps (max 3)"
          },
          role: { type: Type.STRING, description: "The job role title extracted from the job description" }
        },
        required: ["score", "missingKeywords", "skillGaps", "role"]
      }
    }
  });

  return response.text.trim();
}

export async function generateTailoredResumeWithAI(profileText, jdText) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `You are an expert resume writer. Tailor the following base profile/resume to the target job description.
Output ONLY valid HTML that can be inserted into a resume preview container.
Do not include <html>, <body>, or markdown formatting like \`\`\`html.
Do NOT use inline styles or Tailwind CSS classes for colors, fonts, or borders. 
Instead, use these specific semantic classes for styling hooks:
- <p class="contact-info"> for the contact information below the name
- <div class="job-header"> to wrap the job title (<h3>) and date (<span class="date">)
- <p class="company"> for the company name
- <span class="date"> for dates
Use standard tags like <h1> for name, <h2> for section headers, <h3> for job titles, <ul> and <li> for bullet points.

Base Profile:
${profileText}

Job Description:
${jdText}`,
    config: {
      temperature: 0.7
    }
  });

  return response.text.trim();
}
