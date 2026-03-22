import './index.css';
import { scoreResumeWithAI, generateTailoredResumeWithAI } from './services/aiService.js';
import { getHistory, saveHistoryItem, deleteHistoryItem, getTheme, saveTheme } from './services/storageService.js';
import { exportElementToPDF } from './utils/pdfUtils.js';
import { extractTextFromFile } from './utils/fileUtils.js';

// State
let currentModule = 'ats';
let isDarkMode = false;
let parseHistory = [];
let uploadedResumeText = '';

// DOM Elements
const navAts = document.getElementById('nav-ats');
const navGen = document.getElementById('nav-gen');
const moduleAts = document.getElementById('module-ats');
const moduleGen = document.getElementById('module-gen');
const themeToggle = document.getElementById('theme-toggle');
const themeIconDark = document.getElementById('theme-icon-dark');
const themeIconLight = document.getElementById('theme-icon-light');
const themeText = document.getElementById('theme-text');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const sidebar = document.getElementById('sidebar');
const mobileOverlay = document.getElementById('mobile-overlay');

// ATS Elements
const btnAnalyze = document.getElementById('btn-analyze');
const atsResumeUpload = document.getElementById('ats-resume-upload');
const atsResumeFilename = document.getElementById('ats-resume-filename');
const atsJd = document.getElementById('ats-jd');
const atsResultsEmpty = document.getElementById('ats-results-empty');
const atsResultsContent = document.getElementById('ats-results-content');
const scoreCircle = document.getElementById('score-circle');
const scoreText = document.getElementById('score-text');
const missingKeywordsContainer = document.getElementById('missing-keywords');
const skillGapsContainer = document.getElementById('skill-gaps');
const historyList = document.getElementById('history-list');

// Gen Elements
const btnGenerate = document.getElementById('btn-generate');
const genProfile = document.getElementById('gen-profile');
const genJd = document.getElementById('gen-jd');
const resumePreview = document.getElementById('resume-preview');
const btnPrint = document.getElementById('btn-print');
const resumeTemplate = document.getElementById('resume-template');

// Initialize
function init() {
  // Load Theme
  const savedTheme = getTheme();
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDarkMode = true;
    document.documentElement.classList.add('dark');
    updateThemeUI();
  }

  // Load History
  parseHistory = getHistory();
  if (parseHistory.length > 0) {
    renderHistory();
  }

  // Event Listeners
  navAts.addEventListener('click', () => switchModule('ats'));
  navGen.addEventListener('click', () => switchModule('gen'));
  themeToggle.addEventListener('click', toggleTheme);
  btnAnalyze.addEventListener('click', handleAnalyzeResume);
  btnGenerate.addEventListener('click', handleGenerateResume);
  btnPrint.addEventListener('click', handleExportToPDF);
  resumeTemplate.addEventListener('change', handleTemplateChange);
  
  atsResumeUpload.addEventListener('change', handleFileUpload);

  // Mobile Menu
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
  }
  if (mobileOverlay) {
    mobileOverlay.addEventListener('click', closeMobileMenu);
  }
}

function toggleMobileMenu() {
  const isClosed = sidebar.classList.contains('-translate-x-full');
  if (isClosed) {
    sidebar.classList.remove('-translate-x-full');
    mobileOverlay.classList.remove('hidden');
    // Small delay to allow display:block to apply before opacity transition
    setTimeout(() => mobileOverlay.classList.remove('opacity-0'), 10);
  } else {
    closeMobileMenu();
  }
}

function closeMobileMenu() {
  sidebar.classList.add('-translate-x-full');
  mobileOverlay.classList.add('opacity-0');
  setTimeout(() => mobileOverlay.classList.add('hidden'), 300); // match transition duration
}

function handleTemplateChange(e) {
  const template = e.target.value;
  resumePreview.classList.remove('template-modern', 'template-classic', 'template-minimalist');
  resumePreview.classList.add(`template-${template}`);
}

async function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  atsResumeFilename.textContent = file.name;
  atsResumeFilename.classList.remove('hidden');
  
  try {
    uploadedResumeText = await extractTextFromFile(file);
  } catch (err) {
    console.error('Error reading file:', err);
    alert('Failed to read the uploaded file.');
  }
}

async function handleExportToPDF() {
  btnGenerate.disabled = true;
  const originalText = btnPrint.innerHTML;
  btnPrint.innerHTML = 'Exporting...';

  try {
    await exportElementToPDF(resumePreview, 'resume.pdf');
  } catch (err) {
    console.error('PDF Export Error:', err);
    alert('Failed to export PDF. Please try again.');
  } finally {
    btnPrint.innerHTML = originalText;
    btnGenerate.disabled = false;
  }
}

// Navigation
function switchModule(module) {
  currentModule = module;
  if (module === 'ats') {
    moduleAts.classList.remove('hidden');
    moduleGen.classList.add('hidden');
    
    // Active Nav Styling
    navAts.classList.add('bg-[#FF8C00]', 'text-white', 'shadow-md', 'shadow-[#FF8C00]/20');
    navAts.classList.remove('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-800');
    
    navGen.classList.remove('bg-[#FF8C00]', 'text-white', 'shadow-md', 'shadow-[#FF8C00]/20');
    navGen.classList.add('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-800');
  } else {
    moduleAts.classList.add('hidden');
    moduleGen.classList.remove('hidden');
    
    // Active Nav Styling
    navGen.classList.add('bg-[#FF8C00]', 'text-white', 'shadow-md', 'shadow-[#FF8C00]/20');
    navGen.classList.remove('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-800');
    
    navAts.classList.remove('bg-[#FF8C00]', 'text-white', 'shadow-md', 'shadow-[#FF8C00]/20');
    navAts.classList.add('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-100', 'dark:hover:bg-slate-800');
  }

  // Close mobile menu when switching modules
  if (window.innerWidth < 768) {
    closeMobileMenu();
  }
}

// Theme
function toggleTheme() {
  isDarkMode = !isDarkMode;
  if (isDarkMode) {
    document.documentElement.classList.add('dark');
    saveTheme('dark');
  } else {
    document.documentElement.classList.remove('dark');
    saveTheme('light');
  }
  updateThemeUI();
}

function updateThemeUI() {
  if (isDarkMode) {
    themeIconDark.classList.remove('hidden');
    themeIconLight.classList.add('hidden');
    themeText.textContent = 'Light Mode';
  } else {
    themeIconDark.classList.add('hidden');
    themeIconLight.classList.remove('hidden');
    themeText.textContent = 'Dark Mode';
  }
}

// ATS Logic
async function handleAnalyzeResume() {
  const resumeText = uploadedResumeText.trim();
  const jdText = atsJd.value.trim();

  if (!resumeText || !jdText) {
    alert('Please upload a Resume and provide a Job Description text.');
    return;
  }

  btnAnalyze.textContent = 'Analyzing...';
  btnAnalyze.disabled = true;

  try {
    const responseText = await scoreResumeWithAI(resumeText, jdText);
    
    let result;
    try {
      result = JSON.parse(responseText);
      
      // Validation
      if (typeof result.score !== 'number' || !Array.isArray(result.missingKeywords) || !Array.isArray(result.skillGaps) || typeof result.role !== 'string') {
        throw new Error("Malformed AI response structure");
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      alert('The AI generated an incomplete or malformed response. Please try analyzing again.');
      return;
    }

    const finalScore = result.score;
    const missing = result.missingKeywords || [];
    const gaps = result.skillGaps || [];
    const role = result.role || 'Professional';

    // Update UI
    atsResultsEmpty.classList.add('hidden');
    atsResultsContent.classList.remove('hidden');

    // Animate Score
    scoreText.textContent = `${finalScore}%`;
    const circumference = 2 * Math.PI * 40; // r=40 in viewBox 100x100
    const offset = circumference - (finalScore / 100) * circumference;
    scoreCircle.style.strokeDasharray = circumference.toString();
    scoreCircle.style.strokeDashoffset = offset.toString();

    // Render Missing Keywords
    missingKeywordsContainer.innerHTML = '';
    if (missing.length === 0) {
      missingKeywordsContainer.innerHTML = '<span class="text-sm font-medium text-emerald-600 dark:text-emerald-400 flex items-center space-x-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>Great job! No major keywords missing.</span></span>';
    } else {
      missing.forEach(kw => {
        const span = document.createElement('span');
        span.className = 'px-3 py-1.5 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 text-xs font-bold uppercase tracking-wider rounded-lg border border-red-100 dark:border-red-900/50';
        span.textContent = kw;
        missingKeywordsContainer.appendChild(span);
      });
    }

    // Render Skill Gaps
    skillGapsContainer.innerHTML = '';
    if (gaps.length === 0) {
      skillGapsContainer.innerHTML = '<li class="text-sm font-medium text-emerald-600 dark:text-emerald-400 flex items-center space-x-2"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>No major skill gaps detected.</span></li>';
    } else {
      gaps.forEach(gap => {
        const li = document.createElement('li');
        li.className = 'flex items-start space-x-2';
        li.innerHTML = `<svg class="w-5 h-5 text-blue-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg><span class="text-slate-700 dark:text-slate-300 font-medium">${gap}</span>`;
        skillGapsContainer.appendChild(li);
      });
    }

    // Save History
    parseHistory = saveHistoryItem({
      date: new Date().toLocaleDateString(),
      score: finalScore,
      role: role.charAt(0).toUpperCase() + role.slice(1)
    });
    renderHistory();

  } catch (error) {
    console.error('Error analyzing resume:', error);
    alert('An error occurred while analyzing the resume. Please try again.');
  } finally {
    btnAnalyze.textContent = 'Analyze Resume';
    btnAnalyze.disabled = false;
  }
}

function renderHistory() {
  historyList.innerHTML = '';
  if (parseHistory.length === 0) {
    historyList.innerHTML = '<li class="text-slate-400 dark:text-slate-500 italic text-center py-4">No recent parses</li>';
    return;
  }
  
  parseHistory.forEach((item, index) => {
    const li = document.createElement('li');
    li.className = 'flex justify-between items-center p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700 cursor-pointer group';
    
    let scoreColor = 'text-red-500';
    if (item.score >= 70) scoreColor = 'text-emerald-500';
    else if (item.score >= 40) scoreColor = 'text-yellow-500';

    li.innerHTML = `
      <div class="flex-1 min-w-0 pr-2">
        <p class="font-bold text-slate-800 dark:text-slate-200 truncate">${item.role}</p>
        <p class="text-xs text-slate-500 font-medium">${item.date}</p>
      </div>
      <div class="flex items-center space-x-3">
        <span class="font-extrabold text-lg ${scoreColor}">${item.score}%</span>
        <button class="delete-history-btn p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all" data-index="${index}" title="Remove from history">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      </div>
    `;
    historyList.appendChild(li);
  });

  // Add event listeners to delete buttons
  document.querySelectorAll('.delete-history-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent triggering any potential parent click events
      const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
      parseHistory = deleteHistoryItem(index);
      renderHistory();
    });
  });
}

// AI Generator Logic
async function handleGenerateResume() {
  const profile = genProfile.value.trim();
  const jd = genJd.value.trim();

  if (!profile || !jd) {
    alert('Please provide both your Base Profile and the Target Job Description.');
    return;
  }

  btnGenerate.innerHTML = `
    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    Generating...
  `;
  btnGenerate.disabled = true;

  try {
    let generatedHTML = await generateTailoredResumeWithAI(profile, jd);
    
    // Basic validation to ensure we got some HTML content
    if (!generatedHTML || generatedHTML.length < 50) {
      throw new Error("AI response is too short or empty.");
    }

    // Remove markdown formatting if present
    if (generatedHTML.startsWith('\`\`\`html')) {
      generatedHTML = generatedHTML.replace(/^\`\`\`html\n/, '').replace(/\n\`\`\`$/, '');
    } else if (generatedHTML.startsWith('\`\`\`')) {
      generatedHTML = generatedHTML.replace(/^\`\`\`\n/, '').replace(/\n\`\`\`$/, '');
    }
    
    // Further validation to check if it looks like HTML
    if (!generatedHTML.includes('<') || !generatedHTML.includes('>')) {
      throw new Error("AI response does not contain valid HTML.");
    }

    resumePreview.innerHTML = generatedHTML;

  } catch (error) {
    console.error('Error generating resume:', error);
    alert('The AI generated an incomplete or malformed response. Please try generating again.');
  } finally {
    btnGenerate.innerHTML = `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
      <span>Generate Tailored Resume</span>
    `;
    btnGenerate.disabled = false;
  }
}

// Run init
init();
