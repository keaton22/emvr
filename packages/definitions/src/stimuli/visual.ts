import { StimuliDefinition } from './_stimuli'

// TYPES
export const VisualDefinitionKey = 'VISUAL'
export interface VisualDefinition extends StimuliDefinition {
	speed: number
	color: string
}

// DEFAULTS
export const defaultVisualDefinition: VisualDefinition = {
	isEnabled: false,
	speed: 0.5,
	color: '#ffffff',
}
