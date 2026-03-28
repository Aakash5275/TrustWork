import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateResumeContent({ worker, ratings, endorsements }) {
  const ratingsText = ratings.slice(0, 5).map(r =>
    `- Job: ${r.jobTitle}, Rating: ${r.rating}/5, Tags: ${(r.tags || []).join(', ')}, Feedback: "${r.feedback || 'Good work'}"`
  ).join('\n');

  const endorsementsText = endorsements.slice(0, 3).map(e =>
    `- Endorsed for ${e.skillEndorsed} by ${e.contractorName}: "${e.text}"`
  ).join('\n');

  const prompt = `
Generate a professional summary for a construction worker's resume.

Worker Info:
- Name: ${worker.name}
- Location: ${worker.location}
- Skills: ${(worker.skills || []).join(', ')}
- Jobs Completed: ${worker.jobsCompleted || 0}
- Average Rating: ${worker.avgRating || 0}/5
- Trust Score: ${worker.trustScore || 0}/100
- Badges: ${(worker.badges || []).join(', ')}

Work History:
${ratingsText || 'No ratings yet.'}

Endorsements:
${endorsementsText || 'No endorsements yet.'}

Write a 2-3 sentence professional summary that highlights their strengths, skills, and reliability.
Keep it concise and impactful. Do not use markdown formatting.
`;

  if (!process.env.OPENAI_API_KEY) {
    return {
      summary: `${worker.name} is a skilled construction worker based in ${worker.location} with ${worker.jobsCompleted || 0} completed jobs and a trust score of ${worker.trustScore || 0}/100. Specializing in ${(worker.skills || []).slice(0, 3).join(', ')}, they have a proven track record of delivering quality work on time.`,
    };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You write concise professional summaries for construction workers in India.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const summary = completion.choices[0]?.message?.content?.trim() || '';
    return { summary };
  } catch {
    return {
      summary: `${worker.name} is an experienced construction professional with ${worker.jobsCompleted || 0} completed projects and expertise in ${(worker.skills || []).slice(0, 3).join(', ')}. Their trust score of ${worker.trustScore || 0}/100 reflects their commitment to quality and reliability.`,
    };
  }
}
