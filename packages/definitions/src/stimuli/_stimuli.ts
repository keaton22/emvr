import { AudioKeyDefinition } from './audio'
import { VisualKeyDefinition } from './visual'
import { HapticKeyDefinition } from './haptic'
import { SpeedKeyDefinition } from './speed'

// TYPES
export interface StimuliDefinition {
export type StimuliKeyDefinition = AudioKeyDefinition | VisualKeyDefinition | HapticKeyDefinition | SpeedKeyDefinition
	isDisabled: boolean
}

// DEFAULTS
export const defaultStimuliDefinitionKeyOptions: StimuliDefinitionKey[] = [
	AudioDefinitionKey,
	VisualDefinitionKey,
	HapticDefinitionKey,
	SpeedDefinitionKey,
]
