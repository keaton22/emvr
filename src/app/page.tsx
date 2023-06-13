import Link from 'next/link'
import Button from '~/components/common/Button'

export default function Home() {
	return (
		<div className="flex flex-col items-start gap-6">
			<h1 className="text-emvr-gray-500 font-poppins text-4xl font-semibold uppercase">welcome</h1>
			<p className="font-poppins text-emvr-gray-500 lg:w-[390px] w-64 text-sm font-medium leading-5 lg:font-normal">
				At emVR, we believe that everyone deserves to feel their best. Our immersive virtual realtiy environment
				allows you to explore your emotions in a safe and supportive space.
			</p>
			<p className="font-poppins text-emvr-gray-500 text-lg font-semibold lg:font-normal">
				Begin your wellness journey today!
			</p>
			<Link href={'/rooms'}>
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
