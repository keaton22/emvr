import { Socket } from 'socket.io-client'
import { useParams } from 'react-router-dom'
import Redirect from '~/views/common/Redirect'
import { RoomDefinitionKey } from '@definitions/rooms/room'

interface Props {
	webSocket: Socket | null
}

export default function Room(props: Props) {
	const { webSocket } = props
	const { id } = useParams()

    webSocket?.emit(RoomDefinitionKey, id)

	return <Redirect webSocket={webSocket} />
}
