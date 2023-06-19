// ! Replace this with Jordans home page upon merge 
import { type NextPage } from 'next'
import Link from 'next/link'

const Home: NextPage = () => {
	return (
		<div>
			<h1>Hello World! 🌎 I am your home page.</h1>
			<Link href={{ pathname: '/rooms-oe' }}>Click me to go to the room page 🌟 </Link>
		</div>
	)
}

export default Home
