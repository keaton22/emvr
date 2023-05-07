import { StimuliDefinition } from './_stimuli'

// TYPES
export const AudioDefinitionKey = 'AUDIO'
export interface AudioDefinition extends StimuliDefinition {
	volume: number
}

// DEFAULTS
export const defaultAudioDefinition: AudioDefinition = {
	isDisabled: true,
	volume: 0.5,
}
