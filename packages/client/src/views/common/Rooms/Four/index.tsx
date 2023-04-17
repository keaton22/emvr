import { Socket } from 'socket.io-client'
import { Outlet, Link } from "react-router-dom";


interface Props {
	webSocket: Socket | null
}

export default function RoomFour(props: Props) {
  return (
    <div>Four</div>
  )
}
