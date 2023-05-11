import { Socket } from 'socket.io-client'
import { useParams } from 'react-router-dom'
import Redirect from '~/views/common/Redirect'

interface Props {
	webSocket: Socket | null
}

export default function Room(props: Props) {
	return <Redirect webSocket={props.webSocket} />
}
