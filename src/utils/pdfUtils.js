import html2pdf from 'html2pdf.js';

export async function exportElementToPDF(element, filename = 'resume.pdf') {
  // Temporarily remove contenteditable for clean PDF
  const wasEditable = element.getAttribute('contenteditable');
  element.setAttribute('contenteditable', 'false');
  
  const opt = {
    margin:       1,
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true },
    jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
  };

  try {
    await html2pdf().set(opt).from(element).save();
  } finally {
    if (wasEditable) {
      element.setAttribute('contenteditable', wasEditable);
    }
  }
}
