import { AudioDefinitionKey } from './audio'
import { VisualDefinitionKey } from './visual'
import { HapticDefinitionKey } from './haptic'
import { SpeedDefinitionKey } from './speed'

// TYPES
export interface StimuliDefinition {
	isDisabled: boolean
}
export type StimuliDefinitionKey =
	| typeof AudioDefinitionKey
	| typeof VisualDefinitionKey
	| typeof HapticDefinitionKey
	| typeof SpeedDefinitionKey

// DEFAULTS
export const defaultStimuliDefinitionKeyOptions: StimuliDefinitionKey[] = [
	AudioDefinitionKey,
	VisualDefinitionKey,
	HapticDefinitionKey,
	SpeedDefinitionKey,
]
