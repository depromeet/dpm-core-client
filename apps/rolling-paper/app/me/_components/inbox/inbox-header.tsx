import Link from 'next/link';

import { Header } from '@/shared/components';
import { ChevronLeft } from '@/shared/components/icons';

export function InboxHeader() {
	return (
		<div
			data-rp-inbox-header
			className="bg-rp-night-950 supports-[-webkit-touch-callout:none]:pt-safe-area-top supports-[-webkit-touch-callout:none]:fixed supports-[-webkit-touch-callout:none]:inset-x-0 supports-[-webkit-touch-callout:none]:top-0"
		>
			<Header
				className="mx-auto max-w-lg"
				leftAddon={
					<Link
						href="/"
						replace
						aria-label="뒤로 가기"
						className="text-rp-label-night-assistive flex min-h-11 min-w-11 items-center"
					>
						<ChevronLeft aria-hidden="true" />
					</Link>
				}
			>
				<Header.Title>내 롤링페이퍼</Header.Title>
			</Header>
		</div>
	);
}
