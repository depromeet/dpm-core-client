import { memo } from 'react';
import { Txt } from '@depromeet/dpm-system';

const notices = [
	'보낸 롤페는 고치거나 지울 수 없어요',
	'최대 200자까지 쓸 수 있어요',
	'불쾌한 롤페는 신고할 수 있어요',
];

export const HomeNotice = memo(function HomeNotice() {
	return (
		<section className="mt-7 py-4">
			<div className="bg-rp-background-blush-strong text-rp-label-blush space-y-2 px-4 py-6">
				<Txt variant="body1" weight="semibold">
					사용 전 참고해주세요
				</Txt>
				<ul className="list-outside list-disc space-y-1 pl-5 text-sm/5 tracking-[-0.02em] marker:text-[0.625rem]">
					{notices.map((notice) => (
						<li key={notice}>
							<Txt as="span" variant="body2" weight="medium">
								{notice}
							</Txt>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
});
