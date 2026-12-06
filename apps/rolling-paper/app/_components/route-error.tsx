import Image from 'next/image';
import { Button as DpmButton } from '@depromeet/dpm-system';

import errorMailbox from '@/public/error-mailbox.webp';
import { Button } from '@/shared/components/ui';

import { PageFallback } from './page-fallback';

export function RouteError({ onRetry }: { onRetry: () => void }) {
	return (
		<PageFallback
			title="페이지를 불러오지 못했어요"
			description="잠시 후 다시 시도해 주세요."
			illustration={<Image src={errorMailbox} alt="" width={136} height={136} unoptimized />}
		>
			<Button type="button" variant="sora" onClick={onRetry}>
				다시 시도
			</Button>
			<DpmButton asChild variant="none" size="lg">
				<a href="/">홈으로</a>
			</DpmButton>
		</PageFallback>
	);
}
