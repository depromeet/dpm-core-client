import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

import { invitationImageSize } from '../invitation';

const { width, height } = invitationImageSize;
const textWidth = 458;
const titleFontSize = 52;
const fontFamily = 'Pretendard';

function loadImageAssets() {
	return Promise.all([
		readFile(join(process.cwd(), 'shared/invitation/server/assets/invitation-background.png')),
		readFile(join(process.cwd(), '../client/assets/fonts/pretendard/Pretendard-Bold.woff')),
		readFile(join(process.cwd(), '../client/assets/fonts/pretendard/Pretendard-Medium.woff')),
	]);
}

let assets: ReturnType<typeof loadImageAssets> | undefined;

export async function createInvitationImage(
	name: string | null,
	type: 'invite' | 'gift' = 'invite',
) {
	assets ??= loadImageAssets();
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
					<div>
						{type === 'gift' ? '가입하면 바로 열어볼 수 있어요' : '올해가 가기 전 말하지 못한'}
					</div>
					<div>{type === 'gift' ? '지금 확인해보세요' : '따뜻한 마음을 전해보세요'}</div>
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
