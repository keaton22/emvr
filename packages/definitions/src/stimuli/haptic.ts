import { StimuliDefinition } from './_stimuli'

// TYPES
export const HapticDefinitionKey = 'HAPTIC'
export interface HapticDefinition extends StimuliDefinition {
	speed: number
	intensity: HapticIntensityOptionsDefinition
}
export type HapticIntensityOptionsDefinition = 'LOW' | 'MEDIUM' | 'HIGH'

// DEFAULTS
export const defaultHapticDefinition: HapticDefinition = {
	isEnabled: false,
	speed: 0.5,
	intensity: 'MEDIUM',
}
export const defaultHapticIntensityOptions: HapticIntensityOptionsDefinition[] = ['LOW', 'MEDIUM', 'HIGH']
