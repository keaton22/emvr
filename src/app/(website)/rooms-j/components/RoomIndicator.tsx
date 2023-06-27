import { RoomIndicatorDefinition } from '~/definitions/layout/room'

export default function RoomIndicator({ isOccupied }: RoomIndicatorDefinition) {
	return (
		<div
			className={`flex h-5 w-5 items-center justify-center rounded-full bg-white ${
				isOccupied ? 'shadow-emvr-indicator-inner-shadow' : 'shadow-emvr-indicator-box-shadow'
			}`}
		>
			{isOccupied ? (
				<img
					src="/public/images/emvr-images/checkmark.png"
					className="w-2.5"
				/>
			) : null}
		</div>
	)
}
