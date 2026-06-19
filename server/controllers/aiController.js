const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const getModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
};

// @desc    Enhance a bullet point
// @route   POST /api/ai/enhance-bullet
const enhanceBullet = async (req, res) => {
  try {
    const { bullet, jobTitle, company } = req.body;

    if (!bullet) {
      return res.status(400).json({ message: 'Please provide a bullet point to enhance' });
    }

    const model = getModel();
    const prompt = `You are an expert resume writer. Enhance the following resume bullet point to be more impactful, using strong action verbs and quantifiable achievements where possible. Keep it concise (1-2 lines max).

${jobTitle ? `Job Title: ${jobTitle}` : ''}
${company ? `Company: ${company}` : ''}

Original bullet point: "${bullet}"

Return ONLY the enhanced bullet point text, nothing else. Do not include bullet point markers or quotation marks.`;

    const result = await model.generateContent(prompt);
    const enhanced = result.response.text().trim();

    res.json({ original: bullet, enhanced });
  } catch (error) {
    console.error('AI Enhance Error:', error.message);
    if (error.message?.includes('API_KEY')) {
      return res.status(500).json({ message: 'Gemini API key is invalid or not configured. Please check your .env file.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again.' });
  }
};

// @desc    Generate professional summary
// @route   POST /api/ai/generate-summary
const generateSummary = async (req, res) => {
  try {
    const { personalInfo, experience, skills, targetRole } = req.body;

    const model = getModel();
    const prompt = `You are an expert resume writer. Generate a compelling professional summary (3-4 sentences) for a resume based on the following information:

Name: ${personalInfo?.fullName || 'Not provided'}
${targetRole ? `Target Role: ${targetRole}` : ''}

Experience:
${experience?.map(exp => `- ${exp.position} at ${exp.company}`).join('\n') || 'Not provided'}

Key Skills: ${skills?.map(s => s.items?.join(', ')).join('; ') || 'Not provided'}

Write a professional, first-person summary that highlights key strengths, experience level, and value proposition. Return ONLY the summary text, nothing else.`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text().trim();

    res.json({ summary });
  } catch (error) {
    console.error('AI Summary Error:', error.message);
    if (error.message?.includes('API_KEY')) {
      return res.status(500).json({ message: 'Gemini API key is invalid or not configured. Please check your .env file.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again.' });
  }
};

// @desc    Suggest skills based on job title
// @route   POST /api/ai/suggest-skills
const suggestSkills = async (req, res) => {
  try {
    const { jobTitle, currentSkills } = req.body;

    if (!jobTitle) {
      return res.status(400).json({ message: 'Please provide a job title' });
    }

    const model = getModel();
    const prompt = `You are a career advisor. Suggest relevant technical and soft skills for a "${jobTitle}" role that would strengthen a resume.

${currentSkills?.length ? `Current skills: ${currentSkills.join(', ')}` : ''}

Return the skills as a JSON object with this exact format (no markdown, no code blocks):
{"technical": ["skill1", "skill2", "skill3", "skill4", "skill5"], "soft": ["skill1", "skill2", "skill3", "skill4", "skill5"]}

Only suggest skills NOT already in the current skills list. Return 5 technical and 5 soft skills.`;

    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();
    
    // Clean up potential markdown code blocks
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const skills = JSON.parse(text);
    res.json({ suggestions: skills });
  } catch (error) {
    console.error('AI Skills Error:', error.message);
    if (error.message?.includes('API_KEY')) {
      return res.status(500).json({ message: 'Gemini API key is invalid or not configured. Please check your .env file.' });
    }
    res.status(500).json({ message: 'AI service error. Please try again.' });
  }
};

module.exports = { enhanceBullet, generateSummary, suggestSkills };
