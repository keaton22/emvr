import { Socket } from 'socket.io-client'
import { Link } from 'react-router-dom'

export default function Home() {
	return (
		<div>
			<h1>Hello World! 🌎 I am your home page.</h1>
			<Link to="/rooms">Click me to go to the room page 🌟 </Link>
		</div>
	)
}
