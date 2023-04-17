import { Socket } from 'socket.io-client'
import { Outlet, Link } from "react-router-dom";


interface Props {
	webSocket: Socket | null
}

export default function RoomOne(props: Props) {
  return (
    <div>One</div>
  )
}
