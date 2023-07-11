import Image from 'next/image'
import Link from 'next/link'
import FooterLink from './FooterLink'
import FooterButton from './FooterButton'

export default function Footer() {
	return (
		<footer className="absolute bottom-2 w-full">
			<hr className="h-1.5 rounded-full bg-emvr-gray-100" />
			{/* footer container */}
			<div className="mt-3.5 flex flex-row-reverse items-center justify-between md:flex-row md:justify-end md:gap-10">
				{/* aktiga logo container */}
				<div className="grid grid-rows-2 gap-1 font-poppins text-xs font-semibold text-emvr-gray-400">
					<div className="self-end">emVR is powered</div>
					<div className="flex gap-1">
						<span className="self-end">by</span>
						<Link
							href={'https://aktiga.com/'}
							target="_blank"
						>
							<div className="relative h-[24px] w-[83px]">
								<Image
									src={'/images/Aktiga_Wordmark_Horizontal.png'}
									fill={true}
									sizes="(min-width: 640px) 100%"
									alt="Aktiga logo"
									style={{
										position: 'absolute',
										top: '3px',
									}}
								/>
							</div>
						</Link>
					</div>
				</div>

				{/* social buttons */}
				<div>
					<ul className="flex gap-4 lg:gap-10">
						<li>
							<FooterLink href="https://www.linkedin.com/company/aktiga/">
								<FooterButton>
									<Image
										src={'/images/linkedin-icon.png'}
										height={18}
										width={18}
										alt="LinkedIn logo"
									/>
								</FooterButton>
							</FooterLink>
						</li>
						<li>
							<FooterLink href="https://twitter.com/_aktiga">
								<FooterButton>
									<Image
										src={'/images/twitter-icon.png'}
										height={16}
										width={21}
										alt="Twitter logo"
									/>
								</FooterButton>
							</FooterLink>
						</li>
						<li>
							<FooterLink href="https://www.youtube.com/@aktiga">
								<FooterButton>
									<Image
										src={'/images/youtube-icon.png'}
										height={16}
										width={21}
										alt="YouTube logo"
									/>
								</FooterButton>
							</FooterLink>
						</li>
					</ul>
					{/* end social buttons */}
				</div>

				{/* end footer container */}
			</div>
		</footer>
	)
}
