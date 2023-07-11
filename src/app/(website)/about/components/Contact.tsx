import Button from '~/components/Button'
import Link from 'next/link'
import Image from 'next/image'
import envelopes from '~/../public/images/envelopes.png'
import aktigaShapes from '~/../public/images/aktiga_3d-shapes_grayscale.png'

export default function Contact() {
	return (
		<div className="grid grid-rows-4 justify-items-center gap-4 rounded-3xl bg-white py-8 shadow-emvr-inner-shadow lg:grid-cols-2 lg:grid-rows-3 lg:gap-x-8 lg:bg-transparent lg:px-8 lg:shadow-none">
			<h3 className="self-center font-poppins text-2xl font-semibold uppercase text-emvr-gray-500 lg:justify-self-start lg:text-3xl">
				We&aspos;d love to connect
			</h3>
			<p className="px-8 text-center font-poppins text-base text-emvr-gray-500 md:px-24 lg:row-start-2 lg:self-center lg:justify-self-start lg:px-0 lg:text-left">
				emVR is a product of Aktïga where we are building other exciting tools for the web. Vist our site to
				learn more about us and get in touch.
			</p>
			<Link
				href={'https://aktiga.com/contact/'}
				target="_blank"
				className="block self-center rounded-full bg-emvr-green-400 px-8 py-4 font-poppins text-base font-semibold uppercase tracking-widest text-white shadow-emvr-box-shadow hover:bg-emvr-green-500 lg:row-start-3 lg:justify-self-start"
			>
				Take me There!
			</Link>
			<Image
				src={envelopes}
				alt={'email envelopes'}
				className="row-start-1 block self-center lg:hidden"
			/>
			<Image
				src={aktigaShapes}
				alt={'Aktiga shapes'}
				className="hidden lg:row-span-3 lg:block lg:self-center"
			/>
		</div>
	)
}
