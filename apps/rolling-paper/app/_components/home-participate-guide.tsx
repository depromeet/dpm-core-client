import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

const giftBox = '/gift-box.svg';

const guides = [
	{
		image: '/guide-1.webp',
		title: '디퍼를 찾아 롤링페이퍼를 써요',
		descripiton: '보내는 사람과 받는 사람 모두 본명으로만 전달돼요',
	},
	{
		image: '/guide-2.webp',
		title: '공개 여부를 고를 수 있어요',
		descripiton: '공개는 누구나, 비밀은 받는 사람만 읽을 수 있어요',
	},
	{
		image: '/guide-3.webp',
		title: '누군가 내게 롤링페이퍼를 쓰면 알림이 와요',
		descripiton: '롤링페이퍼를 주고받을 수 있어요',
	},
	{
		image: '/guide-4.webp',
		title: '작성자는 기프티콘 이벤트에 자동 응모돼요',
		descripiton: '다른 디퍼에게 안부도 전하고 기프티콘도 받아가요',
	},
];

export function HomeParticipateGuide() {
	return (
		<section className="space-y-6 px-4 pt-7">
			<div className="flex items-center gap-1.5">
				<Image src={giftBox} alt="" width={24} height={25} />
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
						<Txt
							variant="caption1"
							weight="bold"
							className="bg-rp-navy text-rp-blush-300 flex size-4.5 items-center justify-center rounded-full"
						>
							{index + 1}
						</Txt>
						<Txt variant="body1" weight="bold" className="text-label-normal">
							{guide.title}
						</Txt>
						<Txt variant="body2" weight="medium" className="text-label-tertiary">
							{guide.descripiton}
						</Txt>
					</div>
				</div>
			))}
		</section>
	);
}
