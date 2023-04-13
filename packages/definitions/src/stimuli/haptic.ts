import { StimuliDefinition } from './_stimuli'

// TYPES
export const HapticDefinitionKey = 'HAPTIC'
export interface HapticDefinition extends StimuliDefinition {
	intensity: HapticIntensityOptionsDefinition
}
export type HapticIntensityOptionsDefinition = 'LOW' | 'MEDIUM' | 'HIGH'

// DEFAULTS
export const defaultHapticDefinition: HapticDefinition = {
	isDisabled: false,
	intensity: 'MEDIUM',
}
export const defaultHapticIntensityOptions: HapticIntensityOptionsDefinition[] = ['LOW', 'MEDIUM', 'HIGH']
