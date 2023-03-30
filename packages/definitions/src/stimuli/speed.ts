import { StimuliDefinition } from './_stimuli'

export const SpeedDefinitionKey = 'SPEED'
export interface SpeedDefinition extends StimuliDefinition {
	speed: number
}

// DEFAULTS
export const defaultSpeedDefinition: SpeedDefinition = {
	isEnabled: false,
	speed: 0.5,
}
