import { StimuliDefinition } from './_stimuli'

// TYPES
export interface AudioDefinition extends StimuliDefinition {
export const AudioKey = 'AUDIO'
export type AudioKeyDefinition = typeof AudioKey
	volume: number
}

// DEFAULTS
export const defaultAudioDefinition: AudioDefinition = {
	isDisabled: true,
	volume: 0.5,
}
