import Link from 'next/link'
import Button from '~/components/Button'

export default function HomePage() {
	return (
		<div className="flex flex-col items-start gap-6">
			<h1 className="font-poppins text-4xl font-semibold uppercase text-emvr-gray-500">welcome</h1>
			<p className="w-64 font-poppins text-sm font-medium leading-5 text-emvr-gray-500 lg:w-[390px] lg:font-normal">
				At emVR, we believe that everyone deserves to feel their best. Our immersive virtual realtiy environment
				allows you to explore your emotions in a safe and supportive space.
			</p>
			<p className="font-poppins text-lg font-semibold text-emvr-gray-500 lg:font-normal">
				Begin your wellness journey today!
			</p>
			<Link href={'/rooms-j'}>
				<Button
					intent={'primary'}
					size={'large'}
				>
					Start Session
				</Button>
			</Link>
		</div>
	)
}
