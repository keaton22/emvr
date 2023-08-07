import { StimuliBaseDefinition } from './_stimuli'

// TYPES
export const AudioKey = 'AUDIO'
export type AudioKeyDefinition = typeof AudioKey
export interface AudioDefinition extends StimuliBaseDefinition {
	volume: number
}

// DEFAULTS
export const defaultAudioDefinition: AudioDefinition = {
	isDisabled: true,
	volume: 0.5,
}
