import { AudioDefinitionKey } from './audio'
import { VisualDefinitionKey } from './visual'
import { HapticDefinitionKey } from './haptic'

// TYPES
export interface StimuliDefinition {
	isEnabled: boolean
}
export type StimuliDefinitionKey = typeof AudioDefinitionKey | typeof VisualDefinitionKey | typeof HapticDefinitionKey

// DEFAULTS
export const defaultStimuliDefinitionKeyOptions: StimuliDefinitionKey[] = [
	AudioDefinitionKey,
	VisualDefinitionKey,
	HapticDefinitionKey,
]
