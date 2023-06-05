import { StimuliBaseDefinition } from './_stimuli'

export const SpeedKey = 'SPEED'
export type SpeedKeyDefinition = typeof SpeedKey
export interface SpeedDefinition extends StimuliBaseDefinition {
	speed: number
}

// DEFAULTS
export const defaultSpeedDefinition: SpeedDefinition = {
	isDisabled: false,
	speed: 0.5,
}
