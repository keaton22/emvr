import { StimuliBaseDefinition } from './_stimuli'

export const SpeedKey = 'SPEED'
export type SpeedKeyDefinition = typeof SpeedKey
export interface SpeedDefinition extends StimuliBaseDefinition {
	speed: number
    isPaused: boolean
}

// DEFAULTS
export const defaultSpeedDefinition: SpeedDefinition = {
	isDisabled: false,
    isPaused: false,
	speed: 0.5,
}
