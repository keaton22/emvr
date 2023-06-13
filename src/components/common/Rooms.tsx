import jsonData from '~/assets/data/roomData.json'

interface PromiseDefinition {
	userId: number
	id: number
	title: string
	body: string
}

interface RoomDefinition {
	title: string
	image: string
	alt: string
}

async function getData() {
	const res = await fetch('/public/data/roomData.json')
	// The return value is *not* serialized
	// You can return Date, Map, Set, etc.

	// Recommendation: handle errors
	if (!res.ok) {
		// This will activate the closest `error.js` Error Boundary
		throw new Error('Failed to fetch data')
	}

	return res.json()
}

export default async function Rooms() {
	const data: Promise<RoomDefinition[]> = await getData()

	const content = (await data).map((d) => {
		return <h2>{d.title}</h2>
	})

	return content
}
