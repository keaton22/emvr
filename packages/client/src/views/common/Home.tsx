import { Socket } from 'socket.io-client'
import { Outlet, Link } from "react-router-dom";

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	return (
		<div>
			<h1>Hello World! 🌎  I am your home page.</h1>
            <Link to='/rooms'>Click me to go to the room page 🌟 </Link>
		</div>
	)
}
