import type { ReasoningEffort } from './api/types.js'

export type { ReasoningEffort } from './api/types.js'

export type ThinkingConfig = {
  thinking: { type: 'enabled' | 'disabled' }
  output_config?: { effort: ReasoningEffort }
}

export const toThinkingConfig = (
  thinking: boolean,
  effort: ReasoningEffort,
): ThinkingConfig =>
  thinking
    ? { thinking: { type: 'enabled' }, output_config: { effort } }
    : { thinking: { type: 'disabled' } }

export const resolveEffort = (
  previous: ReasoningEffort | undefined,
  current: ReasoningEffort,
): ReasoningEffort => previous ?? current
