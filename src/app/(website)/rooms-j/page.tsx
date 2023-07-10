import { Metadata } from 'next'
import Rooms from './components/Rooms'

export const metadata: Metadata = {
	title: 'Rooms',
}

export default function RoomsPage() {
	return (
		<div>
			<h1 className="pb-20 font-poppins text-4xl font-semibold uppercase text-emvr-gray-500">Select Your Room</h1>
			<Rooms />
		</div>
	)
}
