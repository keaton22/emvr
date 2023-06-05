import { StimuliBaseDefinition } from './_stimuli'

// TYPES
export const HapticKey = 'HAPTIC'
export type HapticKeyDefinition = typeof HapticKey
export interface HapticDefinition extends StimuliBaseDefinition {
	intensity: HapticIntensityOptionsDefinition
}
export type HapticIntensityOptionsDefinition = 'LOW' | 'MEDIUM' | 'HIGH'

// DEFAULTS
export const defaultHapticDefinition: HapticDefinition = {
	isDisabled: true,
	intensity: 'MEDIUM',
}
export const defaultHapticIntensityOptions: HapticIntensityOptionsDefinition[] = ['LOW', 'MEDIUM', 'HIGH']
