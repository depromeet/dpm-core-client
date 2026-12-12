import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

import { invitationImageSize } from '@/shared/invitation';

const { width, height } = invitationImageSize;
const textWidth = 458;
const titleFontSize = 52;
const fontFamily = 'Pretendard';
const fontDirectory = join(process.cwd(), '../client/assets/fonts/pretendard');
const assets = Promise.all([
	readFile(join(process.cwd(), 'app/invite/[slug]/image/_assets/invitation-background.png')),
	readFile(join(fontDirectory, 'Pretendard-Bold.woff')),
	readFile(join(fontDirectory, 'Pretendard-Medium.woff')),
]);

export async function createInvitationImage(name: string | null) {
	const [background, bold, medium] = await assets;
	const title = name ? `${name}님의` : '초대장이 왔어요';
	const nameFontSize = Math.max(
		1,
		Math.min(titleFontSize, Math.floor(textWidth / Array.from(title).length)),
	);

	return new ImageResponse(
		<div
			style={{
				display: 'flex',
				width,
				height,
				color: '#fff6e3',
				fontFamily,
				backgroundImage: `url(data:image/png;base64,${background.toString('base64')})`,
				backgroundSize: '100% 100%',
			}}
		>
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'flex-start',
					position: 'absolute',
					left: 120,
					top: 75,
					gap: 24,
				}}
			>
				<div
					style={{
						display: 'flex',
						padding: '8px 16px',
						borderRadius: 24,
						backgroundColor: 'rgba(255, 246, 227, 0.14)',
						fontSize: 24,
						fontWeight: 700,
						lineHeight: '32px',
					}}
				>
					12.14 - 12.31
				</div>
				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						fontSize: titleFontSize,
						fontWeight: 700,
						lineHeight: '64px',
					}}
				>
					<div
						style={{ display: 'flex', alignItems: 'center', height: 64, fontSize: nameFontSize }}
					>
						{title}
					</div>
					<div>롤링페이퍼</div>
				</div>
				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						fontSize: 28,
						fontWeight: 500,
						lineHeight: '40px',
					}}
				>
					<div>올해가 가기 전 말하지 못한</div>
					<div>따뜻한 마음을 전해보세요</div>
				</div>
			</div>
		</div>,
		{
			width,
			height,
			fonts: [
				{ name: fontFamily, data: bold, weight: 700 },
				{ name: fontFamily, data: medium, weight: 500 },
			],
		},
	);
}
