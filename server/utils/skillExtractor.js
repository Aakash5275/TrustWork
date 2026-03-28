import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const KNOWN_SKILLS = [
  'Masonry', 'Plastering', 'Plumbing', 'Electrical', 'Carpentry',
  'Welding', 'Painting', 'Tiling', 'Roofing', 'Steel Fixing',
  'Concrete Work', 'Excavation', 'Scaffolding', 'Waterproofing',
  'Finishing', 'General Labour',
];

export async function extractSkillsFromText(text) {
  if (!process.env.OPENAI_API_KEY) {
    // Fallback: simple keyword match
    return KNOWN_SKILLS.filter(s => text.toLowerCase().includes(s.toLowerCase()));
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a construction industry skill extractor. Given a job review or description, extract relevant construction skills.
Only return skills from this list: ${KNOWN_SKILLS.join(', ')}.
Return a JSON array of matched skill strings only. Example: ["Masonry", "Painting"]`,
        },
        { role: 'user', content: text },
      ],
      temperature: 0,
      max_tokens: 100,
    });

    const raw = completion.choices[0]?.message?.content?.trim() || '[]';
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(s => KNOWN_SKILLS.includes(s)) : [];
  } catch {
    // Fallback to keyword match on failure
    return KNOWN_SKILLS.filter(s => text.toLowerCase().includes(s.toLowerCase()));
  }
}
