import { StimuliDefinition } from './_stimuli'

export const SpeedDefinitionKey = 'SPEED'
export interface SpeedDefinition extends StimuliDefinition {
	speed: number
}

// DEFAULTS
export const defaultSpeedDefinition: SpeedDefinition = {
	isDisabled: false,
	speed: 0.5,
}
