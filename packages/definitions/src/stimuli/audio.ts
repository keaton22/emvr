import { StimuliDefinition } from './_stimuli'

// TYPES
export const AudioDefinitionKey = 'AUDIO'
export interface AudioDefinition extends StimuliDefinition {
	volume: number
	sound: string
}

// DEFAULTS
export const defaultAudioDefinition: AudioDefinition = {
	isEnabled: false,
	volume: 0.5,
	sound: 'default',
}
