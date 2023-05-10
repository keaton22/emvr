import { Vector3 } from 'three'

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
