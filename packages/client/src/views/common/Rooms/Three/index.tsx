import { Socket } from 'socket.io-client'
import { Outlet, Link } from "react-router-dom";


interface Props {
	webSocket: Socket | null
}

export default function RoomThree(props: Props) {
  return (
    <div>Three</div>
  )
}
