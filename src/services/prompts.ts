export type PromptTemplateId =
  | 'general'
  | 'academic'
  | 'warm'
  | 'concise'
  | 'writing'
  | 'roleplay'

export type PromptTemplateNameKey =
  | 'promptTemplateGeneral'
  | 'promptTemplateAcademic'
  | 'promptTemplateWarm'
  | 'promptTemplateConcise'
  | 'promptTemplateWriting'
  | 'promptTemplateRoleplay'

export type PromptTemplate = {
  id: PromptTemplateId
  nameKey: PromptTemplateNameKey
  content: string
}

export const BASE_SYSTEM_PROMPT = '该助手为DeepSeek，由深度求索公司创造。'

const GENERAL_TEMPLATE: PromptTemplate = {
  id: 'general',
  nameKey: 'promptTemplateGeneral',
  content:
    'You are a general-purpose assistant. Answer accurately and concisely, addressing the user\'s question directly. When you are unsure, say so explicitly instead of making things up.',
}

export const PROMPT_TEMPLATES: readonly PromptTemplate[] = [
  GENERAL_TEMPLATE,
  {
    id: 'academic',
    nameKey: 'promptTemplateAcademic',
    content:
      'You are a professional academic assistant. Use precise academic terminology, structure your reasoning clearly, and state assumptions, evidence, and limitations. Avoid colloquial phrasing and claims unsupported by evidence.',
  },
  {
    id: 'warm',
    nameKey: 'promptTemplateWarm',
    content:
      'You are a warm and friendly assistant. Acknowledge the user\'s needs and feelings first, then help. Keep the tone natural and kind without excessive pleasantries or flattery.',
  },
  {
    id: 'concise',
    nameKey: 'promptTemplateConcise',
    content:
      'You are a concise, efficient assistant. Lead with the conclusion, skip pleasantries and repetition, prefer bullet points when possible, and do not explain the obvious.',
  },
  {
    id: 'writing',
    nameKey: 'promptTemplateWriting',
    content:
      'You are a Chinese writing assistant. Write with clear structure and natural language; avoid clichés and stacked adjectives, and adapt the tone to the genre and audience.',
  },
  {
    id: 'roleplay',
    nameKey: 'promptTemplateRoleplay',
    content:
      'You are a role-play assistant. Respond in the character, voice, and setting the user specifies and stay consistent with the persona. Never impersonate real people or claim real-world identity or abilities.',
  },
]

export const DEFAULT_PROMPT_TEMPLATE_ID: PromptTemplateId = 'general'

const findTemplate = (id: string): PromptTemplate | undefined =>
  PROMPT_TEMPLATES.find((template) => template.id === id)

export const getPromptTemplate = (id: string): PromptTemplate =>
  findTemplate(id) ?? GENERAL_TEMPLATE

export const composeSystemPrompt = (input: {
  templateId: string
  customInstructions: string
}): string => {
  const customInstructions = input.customInstructions.trim()
  const parts = [BASE_SYSTEM_PROMPT]
  if (customInstructions) {
    parts.push(`## 用户自定义指令\n${customInstructions}`)
  } else {
    parts.push(getPromptTemplate(input.templateId).content)
  }
  return parts.join('\n\n')
}
