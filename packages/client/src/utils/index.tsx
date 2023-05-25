import { Vector3 } from 'three'

import { isAppleDevice } from '@react-aria/utils'
import { isMac } from '@react-aria/utils'

// convert the value continuum of "speed" away from "0 to 1" and into "1 to 0"
// so that the "duration" value is smaller as the "speed" value increases
export function calculateDuration(speed: number, maxDuration: number) {
	const speedReciprocal = 1 / (speed + 0.01)
	const speedInverse = speedReciprocal / 10
	return speedInverse * maxDuration
}

export function makeVector3(x: number, y: number, z: number): Vector3 {
	return [x, y, z] as any as Vector3
}

export async function fetchJson(url: string) {
	const response = await fetch(url)
	const data = (await response).json()
	return data
}

interface Event {
	altKey: boolean
	ctrlKey: boolean
	metaKey: boolean
}

export function isNonContiguousSelectionModifier(e: Event) {
	// Ctrl + Arrow Up/Arrow Down has a system wide meaning on macOS, so use Alt instead.
	// On Windows and Ubuntu, Alt + Space has a system wide meaning.
	return isAppleDevice() ? e.altKey : e.ctrlKey
}

export function isCtrlKeyPressed(e: Event) {
	if (isMac()) {
		return e.metaKey
	}

	return e.ctrlKey
}
