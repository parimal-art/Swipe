import mammoth from 'mammoth';

const extractTextFromPDF = async (buffer) => {
  try {
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
};

const extractTextFromDOCX = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX file');
  }
};

const extractEmail = (text) => {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
};

const extractPhone = (text) => {
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const match = text.match(phoneRegex);
  return match ? match[0].replace(/\D/g, '') : null;
};

const extractName = (text) => {
  const lines = text.split('\n').filter(line => line.trim());

  if (lines.length === 0) return null;

  const firstLine = lines[0].trim();

  const nameRegex = /^[A-Z][a-z]+\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)?$/;

  if (nameRegex.test(firstLine) && firstLine.length < 50) {
    return firstLine;
  }

  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i].trim();
    if (nameRegex.test(line) && line.length < 50) {
      return line;
    }
  }

  return null;
};

const parseResume = async (file) => {
  let text = '';

  if (file.mimetype === 'application/pdf') {
    text = await extractTextFromPDF(file.buffer);
  } else if (
    file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    text = await extractTextFromDOCX(file.buffer);
  } else {
    throw new Error('Unsupported file type. Please upload PDF or DOCX.');
  }

  const name = extractName(text);
  const email = extractEmail(text);
  const phone = extractPhone(text);

  return {
    parsedText: text,
    name,
    email,
    phone
  };
};

export { parseResume };