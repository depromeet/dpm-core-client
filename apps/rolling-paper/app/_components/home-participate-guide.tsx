import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

const giftBox = '/gift-box.svg';

const deeperGuides = [
	{
		image: '/guide-1.webp',
		title: '디퍼를 찾아 롤링페이퍼를 써요',
		description: '보내는 사람과 받는 사람 모두 본명으로만 전달돼요',
	},
	{
		image: '/guide-2.webp',
		title: '공개 여부를 고를 수 있어요',
		description: '공개는 누구나, 비밀은 받는 사람만 읽을 수 있어요',
	},
	{
		image: '/guide-3.webp',
		title: '누군가 내게 롤링페이퍼를 쓰면 알림이 와요',
		description: '롤링페이퍼를 주고받을 수 있어요',
	},
	{
		image: '/guide-4.webp',
		title: '작성자는 기프티콘 이벤트에 자동 응모돼요',
		description: '다른 디퍼에게 안부도 전하고 기프티콘도 받아가요',
	},
];

const nonDeeperGuides = [
	{
		image: '/guide-5.webp',
		title: '초대장을 보내 롤링페이퍼를 받아요',
		description: '카카오톡이나 링크로 친구에게 내 롤링페이퍼를 알려요',
	},
	{
		image: '/guide-6.webp',
		title: '받은 초대장으로 나도 써줄 수 있어요',
		description: '친구가 보낸 초대장을 누르면 친구에게 롤링페이퍼를 써요',
	},
	{
		image: '/guide-2.webp',
		title: '메시지의 공개 여부는 고를 수 있어요',
		description: '공개는 누구나, 비밀은 받는 사람만 읽을 수 있어요',
	},
];

const isDeeper = false;

export function HomeParticipateGuide() {
	const guides = isDeeper ? deeperGuides : nonDeeperGuides;

	return (
		<section className="space-y-6 px-4 pt-7">
			<div className="flex items-center gap-1.5">
				<Image src={giftBox} alt="" width={24} height={26} />
				<Txt variant="title2" weight="bold" className="text-rp-label-blush-title">
					롤링페이퍼 참여 방법
				</Txt>
			</div>
			{guides.map((guide, index) => (
				<div key={guide.title} className="flex flex-col gap-4">
					<Image
						alt=""
						src={guide.image}
						width={1029}
						height={420}
						className="h-auto w-full"
						unoptimized
					/>
					<div>
						<Txt variant="body1" weight="bold" className="text-label-normal">
							{guide.title}
						</Txt>
						<Txt variant="body2" weight="medium" className="text-label-tertiary">
							{guide.description}
						</Txt>
					</div>
				</div>
			))}
		</section>
	);
}
