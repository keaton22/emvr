import { StimuliDefinition } from './_stimuli'

// TYPES
export interface HapticDefinition extends StimuliDefinition {
export const HapticKey = 'HAPTIC'
export type HapticKeyDefinition = typeof HapticKey
	intensity: HapticIntensityOptionsDefinition
}
export type HapticIntensityOptionsDefinition = 'LOW' | 'MEDIUM' | 'HIGH'

// DEFAULTS
export const defaultHapticDefinition: HapticDefinition = {
	isDisabled: true,
	intensity: 'MEDIUM',
}
export const defaultHapticIntensityOptions: HapticIntensityOptionsDefinition[] = ['LOW', 'MEDIUM', 'HIGH']
