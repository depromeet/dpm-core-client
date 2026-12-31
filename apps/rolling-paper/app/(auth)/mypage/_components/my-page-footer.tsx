import Image from 'next/image';

import copyrightImage from '@/public/depromeet/copyright.png';
import textLogo from '@/public/depromeet/text-logo.svg';
import { AppLayoutContent } from '@/shared/layout';

import { ExternalLink } from './external-link';

const policyLinks = [
	{
		name: '개인정보 처리방침',
		href: 'https://depromeet.notion.site/24645b4338b380a59fd3d82fad44c5fd',
	},
	{
		name: '서비스 이용약관',
		href: 'https://depromeet.notion.site/24645b4338b38010b874e707c7d94e3e',
	},
];

const socialLinks = [
	{ name: 'Instagram', href: 'https://www.instagram.com/depromeet/' },
	{ name: 'Behance', href: 'https://www.behance.net/Depromeet' },
	{ name: 'Github', href: 'https://github.com/depromeet/' },
	{ name: 'Medium', href: 'https://depromeet.medium.com/' },
	{ name: 'LinkedIn', href: 'https://www.linkedin.com/company/depromeet/' },
];

export function MyPageFooter() {
	return (
		<footer className="mt-31 flex flex-1 bg-background-inverse pt-6.5 pb-[max(1.625rem,var(--spacing-safe-area-bottom))]">
			<AppLayoutContent>
				<div className="flex flex-col gap-16 px-4">
					<div className="flex flex-col gap-4.5">
						<div className="p-1">
							<Image src={textLogo} width={112} height={16} alt="DPMCORE" />
						</div>
						<ul className="flex flex-wrap gap-x-2 text-xs/[1.33] font-semibold text-label-assistive">
							{policyLinks.map(({ name, href }) => (
								<li key={name}>
									<ExternalLink href={href} className="inline-block p-0.5 underline">
										{name}
									</ExternalLink>
								</li>
							))}
						</ul>
					</div>
					<div className="flex flex-col gap-1.25">
						<ul className="flex flex-wrap items-center text-sm/[1.33] font-medium text-label-assistive">
							{socialLinks.map(({ name, href }) => (
								<li
									key={name}
									className="flex items-center not-first:before:mx-2 not-first:before:h-2.5 not-first:before:w-px not-first:before:bg-current"
								>
									<ExternalLink href={href} className="py-1">
										{name}
									</ExternalLink>
								</li>
							))}
						</ul>
						<Image
							src={copyrightImage}
							alt="© 2025 DEPROMEET. ALL RIGHTS RESERVED."
							width={167}
							height={6}
						/>
					</div>
				</div>
			</AppLayoutContent>
		</footer>
	);
}
