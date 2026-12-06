import Image from 'next/image';
import Link from 'next/link';

import emptyMailbox from '@/public/empty-mailbox.webp';
import { Button } from '@/shared/components/ui';

import { PageFallback } from './_components/page-fallback';

export default function NotFoundPage() {
	return (
		<PageFallback
			title="페이지를 찾을 수 없어요"
			description="주소를 다시 확인하거나 홈으로 돌아가 주세요."
			illustration={<Image src={emptyMailbox} alt="" width={136} height={136} unoptimized />}
		>
			<Button asChild variant="sora">
				<Link href="/">홈으로</Link>
			</Button>
		</PageFallback>
	);
}
