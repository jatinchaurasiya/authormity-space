// OpenRouter AI Integration for Authormity.space
// Uses FREE models - auto-switches between available models

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'

// Free models available on OpenRouter (will auto-switch)
const FREE_MODELS = [
  'google/gemma-2-9b-8192',
  'anthropic/claude-3-haiku',
  'google/gemini-pro-1.5-flash',
  'meta-llama/llama-3.1-8b-instruct',
  'mistralai/mistral-7b-instruct'
]

interface AIRequest {
  model?: string
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
  temperature?: number
  max_tokens?: number
}

interface AIResponse {
  id: string
  choices: {
    message: {
      content: string
    }
    finish_reason: string
  }[]
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

// Voice profile to system prompt
export function buildVoiceProfilePrompt(voiceProfile: any): string {
  if (!voiceProfile) {
    return 'You are a professional LinkedIn content writer. Write in a conversational, authentic tone.'
  }

  const parts = [
    `You are writing as ${voiceProfile.sentenceLength === 'short' ? 'using short, punchy sentences' : voiceProfile.sentenceLength === 'long' ? 'using longer, detailed sentences' : 'using a mix of sentence lengths'}.`,
    ` vocabulary style: ${voiceProfile.vocabularyStyle?.join(', ') || 'professional'}.`,
    ` Hook style: ${voiceProfile.hookStyles?.join(', ') || 'engaging'}.`,
    ` CTA style: ${voiceProfile.ctaPatterns?.join(', ') || 'conversational'}.`,
    voiceProfile.emojiUsage === 'much' ? 'Use emojis frequently.' : voiceProfile.emojiUsage === 'moderate' ? 'Use emojis sparingly.' : 'Do not use emojis.',
    voiceProfile.contractionUsage === 'frequent' ? 'Use contractions (don\'t, can\'t, I\'m).' : 'Use formal language (do not, cannot, I am).',
    '\n\nIMPORTANT: Write exactly like the following sample posts:\n' + (voiceProfile.samplePosts || []).join('\n\n')
  ]

  return parts.join(' ')
}

// Generate AI response using OpenRouter
export async function generateWithAI(request: AIRequest): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY not configured')
  }

  // Use specified model or pick first free model
  const model = request.model || FREE_MODELS[0]

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'Authormity.space'
      },
      body: JSON.stringify({
        model,
        messages: request.messages,
        temperature: request.temperature || 0.82,
        max_tokens: request.max_tokens || 1000
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('OpenRouter error:', error)
      
      // Try fallback model if first one fails
      if (FREE_MODELS.includes(model) && model !== FREE_MODELS[FREE_MODELS.length - 1]) {
        const fallbackModel = FREE_MODELS[FREE_MODELS.indexOf(model) + 1]
        console.log(`Trying fallback model: ${fallbackModel}`)
        return generateWithAI({ ...request, model: fallbackModel })
      }
      
      throw new Error(`AI generation failed: ${response.status}`)
    }

    const data: AIResponse = await response.json()
    return data.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('AI generation error:', error)
    throw error
  }
}

// Generate a LinkedIn post
export async function generateLinkedInPost({
  topic,
  tone = 'professional',
  voiceProfile,
  mode = 'standard',
  length = 'medium'
}: {
  topic: string
  tone?: string
  voiceProfile?: any
  mode?: 'standard' | 'hook_first' | 'story' | 'opinion' | 'howto' | 'data' | 'thread'
  length?: 'short' | 'medium' | 'long'
}): Promise<string> {
  const systemPrompt = buildVoiceProfilePrompt(voiceProfile)

  let userPrompt = ''
  
  switch (mode) {
    case 'hook_first':
      userPrompt = `Write 7 different hooks for a LinkedIn post about: "${topic}". Each hook should be under 12 words and grab attention. Number them 1-7.`
      break
    case 'story':
      userPrompt = `Write a personal story LinkedIn post about "${topic}". Structure: What happened → What I learned → Who should care. Write in ${length} length.`
      break
    case 'opinion':
      userPrompt = `Write a bold opinion LinkedIn post about "${topic}". State your controversial take, defend it, invite debate. ${length === 'short' ? 'Keep it concise.' : ''}`
      break
    case 'howto':
      userPrompt = `Write a how-to LinkedIn post about "${topic}". Steps should be actionable and specific. ${length === 'short' ? 'Keep it brief.' : 'Include details.'}`
      break
    case 'data':
      userPrompt = `Write a data-driven LinkedIn post about "${topic}". Include statistics, explain what they mean, give actionable conclusion.`
      break
    case 'thread':
      userPrompt = `Write a LinkedIn thread (5 posts) about "${topic}". Each post should be standalone but connect as a series. Start with hook, end with CTA.`
      break
    default:
      userPrompt = `Write a LinkedIn post about "${topic}". Tone: ${tone}. Length: ${length}. Include hook, body, and CTA.`
  }

  const response = await generateWithAI({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.82,
    max_tokens: length === 'long' ? 1500 : 1000
  })

  return response
}

// Auto-tag a swipe file (analyze content)
export async function autoTagSwipeFile(content: string): Promise<{
  hook_style: string
  tone: string
  content_type: string
  keywords: string[]
}> {
  const response = await generateWithAI({
    messages: [
      {
        role: 'system',
        content: 'You analyze LinkedIn posts and return structured tags. Return ONLY valid JSON.'
      },
      {
        role: 'user',
        content: `Analyze this LinkedIn post and return JSON with: hook_style (question/bold_claim/story/stat/list), tone (conversational/professional/casual), content_type (howto/story/opinion/data/list/announcement), keywords (array of 5 topic keywords):

${content}`
      }
    ],
    temperature: 0.1,
    max_tokens: 300
  })

  try {
    return JSON.parse(response)
  } catch {
    return {
      hook_style: 'story',
      tone: 'professional',
      content_type: 'opinion',
      keywords: []
    }
  }
}

// Generate AI comments
export async function generateComment({
  postContent,
  userContext = '',
  voiceProfile
}: {
  postContent: string
  userContext?: string
  voiceProfile?: any
}): Promise<{
  addValue: string
  agreeExpand: string
  question: string
  disagree: string
}> {
  const systemPrompt = buildVoiceProfilePrompt(voiceProfile)
  
  const response = await generateWithAI({
    messages: [
      { role: 'system', content: systemPrompt + '\n\nGenerate 4 different LinkedIn comments. Return ONLY valid JSON with keys: addValue, agreeExpand, question, disagree. Each comment 2-4 sentences, specific to the post.' },
      { role: 'user', content: `Post: "${postContent}"\n\nContext: ${userContext || 'None'}` }
    ],
    temperature: 0.85,
    max_tokens: 800
  })

  try {
    return JSON.parse(response)
  } catch {
    return {
      addValue: 'Great insight! I\'ve had a similar experience.',
      agreeExpand: 'Exactly right. I\'ve found the same thing in my work.',
      question: 'What about when someone is just starting out? How would you recommend they begin?',
      disagree: 'I see your point, but I think there\'s another angle to consider...'
    }
  }
}

// Humanize AI-written post
export async function humanizePost(content: string, voiceProfile: any): Promise<string> {
  const systemPrompt = buildVoiceProfilePrompt(voiceProfile) + '\n\nRewrite this post to sound more natural and human. Vary sentence length, add specificity, remove filler phrases.'

  const response = await generateWithAI({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Rewrite this LinkedIn post to sound more human:\n\n${content}` }
    ],
    temperature: 0.9,
    max_tokens: 1000
  })

  return response
}

// Hook rating
export async function rateHook(hook: string): Promise<{
  score: number
  scrollStopping: number
  curiosity: number
  clarity: number
  specificity: number
  verdict: string
  improvedHook?: string
}> {
  const response = await generateWithAI({
    messages: [
      { role: 'system', content: 'You rate LinkedIn hooks. Return ONLY valid JSON with scores 1-10.' },
      { role: 'user', content: `Rate this hook: "${hook}"

Return JSON with: score (overall 1-10), scrollStopping (1-10), curiosity (1-10), clarity (1-10), specificity (1-10), verdict (one sentence), improvedHook (rewritten version if score < 8)` }
    ],
    temperature: 0.2,
    max_tokens: 300
  })

  try {
    return JSON.parse(response)
  } catch {
    return {
      score: 5,
      scrollStopping: 5,
      curiosity: 5,
      clarity: 5,
      specificity: 5,
      verdict: 'Could not analyze hook.'
    }
  }
}