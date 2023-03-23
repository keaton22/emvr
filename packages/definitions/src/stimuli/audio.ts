import { StimuliDefinition } from './_stimuli'

// TYPES
export const AudioDefinitionKey = 'AUDIO'
export interface AudioDefinition extends StimuliDefinition {
	speed: number
	volume: number
}

// DEFAULTS
export const defaultAudioDefinition: AudioDefinition = {
	isEnabled: false,
	speed: 0.5,
	volume: 0.5,
}
