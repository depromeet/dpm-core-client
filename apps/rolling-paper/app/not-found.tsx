import Image from 'next/image';
import Link from 'next/link';

import errorSnowman from '@/public/error-snowman.webp';
import { PageFallback } from '@/shared/components';
import { Button } from '@/shared/components/ui';

export default function NotFoundPage() {
	return (
		<PageFallback
			title="페이지를 찾을 수 없어요"
			description="주소를 다시 확인하거나 홈으로 돌아가 주세요."
			illustration={<Image src={errorSnowman} alt="" width={200} height={200} unoptimized />}
		>
			<Button asChild variant="sora">
				<Link href="/">홈으로</Link>
			</Button>
		</PageFallback>
	);
}
