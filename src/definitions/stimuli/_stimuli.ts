import { AudioKeyDefinition } from './audio'
import { VisualKeyDefinition } from './visual'
import { HapticKeyDefinition } from './haptic'
import { SpeedKeyDefinition } from './speed'

// TYPES
export type StimuliKeyDefinition = AudioKeyDefinition | VisualKeyDefinition | HapticKeyDefinition | SpeedKeyDefinition
// export type StimuliDefinition = AudioDefinition | VisualDefinition | HapticDefinition | SpeedDefinition
// export interface StimuliDefinition<StimuliKey> extends AudioDefinition ?  {}
export interface StimuliBaseDefinition {
	isDisabled: boolean
}

// DEFAULTS
