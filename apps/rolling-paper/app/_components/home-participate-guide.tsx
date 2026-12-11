import Image from 'next/image';
import { memo, type Ref } from 'react';
import { Txt } from '@depromeet/dpm-system';

import giftBox from '@/public/gift-box.svg';
import guide1 from '@/public/guides/guide-1.webp';
import guide2 from '@/public/guides/guide-2.webp';
import guide3 from '@/public/guides/guide-3.webp';
import guide4 from '@/public/guides/guide-4.webp';
import guide5 from '@/public/guides/guide-5.webp';
import guide6 from '@/public/guides/guide-6.webp';

const deeperGuides = [
	{
		image: guide1,
		title: '디퍼를 검색해 롤링페이퍼를 써요',
		description: '보내는 사람과 받는 사람 모두 본명으로만 전달돼요',
	},
	{
		image: guide2,
		title: '메시지의 공개 여부는 고를 수 있어요',
		description: '공개는 누구나, 비밀은 받는 사람만 읽을 수 있어요',
	},
	{
		image: guide3,
		title: '누군가 내게 롤링페이퍼를 쓰면 알림이 와요',
		description: '알림으로 들어가 롤링페이퍼를 확인할 수 있어요',
	},
	{
		image: guide4,
		title: '작성자는 기프티콘 이벤트에 자동 응모돼요',
		description: '다른 디퍼에게 안부도 전하고 기프티콘도 받아가요',
	},
];

const nonDeeperGuides = [
	{
		image: guide5,
		title: '롤링페이퍼를 받고싶은 친구에게 초대장을 보내요',
		description: '카카오톡이나 링크로 친구에게 내 롤링페이퍼를 전달해요',
	},
	{
		image: guide6,
		title: '초대장을 받았다면 나도 써줄 수 있어요',
		description:
			'친구가 보낸 초대장을 누른 후 카카오톡으로 가입하면, 친구에게 롤링페이퍼를 쓸 수 있어요',
	},
	{
		image: guide2,
		title: '메시지의 공개 여부는 고를 수 있어요',
		description: '공개는 서비스 이용자 누구나, 비밀은 받는 사람만 읽을 수 있어요',
	},
];

interface HomeParticipateGuideProps {
	isDeeper: boolean;
	firstImageRef: Ref<HTMLImageElement>;
	titleRef: Ref<HTMLHeadingElement>;
}

export const HomeParticipateGuide = memo(function HomeParticipateGuide({
	isDeeper,
	firstImageRef,
	titleRef,
}: HomeParticipateGuideProps) {
	const guides = isDeeper ? deeperGuides : nonDeeperGuides;

	return (
		<section className="text-rp-night-900 flex flex-col gap-11 px-4 py-7">
			<div className="flex items-center gap-1.5">
				<Image src={giftBox} alt="" width={24} height={26} loading="eager" />
				<h2 ref={titleRef} tabIndex={-1}>
					<Txt as="span" variant="title1" weight="bold">
						롤링페이퍼, 이렇게 참여해요
					</Txt>
				</h2>
			</div>
			{guides.map((guide, index) => (
				<div key={guide.title} className="flex flex-col gap-3">
					<Image
						ref={index === 0 ? firstImageRef : undefined}
						alt=""
						src={guide.image}
						width={guide.image.width}
						height={guide.image.height}
						className="h-auto w-full rounded-lg"
						loading={index === 0 ? 'eager' : 'lazy'}
						unoptimized
					/>
					<div className="space-y-0.5">
						<Txt variant="body1" weight="semibold">
							{guide.title}
						</Txt>
						<Txt variant="body2" weight="medium" className="text-[#464e74]">
							{guide.description}
						</Txt>
					</div>
				</div>
			))}
		</section>
	);
});
