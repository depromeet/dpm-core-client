import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import errorSnowman from '@/public/error-snowman.webp';
import { cn } from '@/shared/utils';

interface ErrorNoticeProps {
	title: string;
	description?: string;
	titleId?: string;
	heading?: 'h1' | 'h2';
	className?: string;
}

export function ErrorNotice({
	title,
	description = '잠시 후 다시 시도해주세요',
	titleId,
	heading = 'h1',
	className,
}: ErrorNoticeProps) {
	return (
		<div className={cn('flex flex-col items-center gap-5 px-4 pb-5 text-center', className)}>
			<Image src={errorSnowman} alt="" width={200} height={200} unoptimized />
			<div className="flex flex-col gap-3 break-keep">
				<Txt as={heading} variant="headline1" weight="bold" id={titleId}>
					{title}
				</Txt>
				<Txt as="p" variant="body2" weight="medium">
					{description}
				</Txt>
			</div>
		</div>
	);
}
