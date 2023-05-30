import { StimuliDefinition } from './_stimuli'

export interface SpeedDefinition extends StimuliDefinition {
export const SpeedKey = 'SPEED'
export type SpeedKeyDefinition = typeof SpeedKey
	speed: number
}

// DEFAULTS
export const defaultSpeedDefinition: SpeedDefinition = {
	isDisabled: false,
	speed: 0.5,
}
