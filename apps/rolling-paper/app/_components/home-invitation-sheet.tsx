'use client';

import Image from 'next/image';
import Script from 'next/script';
import { type MouseEvent, useRef } from 'react';
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
	toast,
} from '@depromeet/dpm-system';

import { Button, LinkIcon } from '@/shared/components';
import { env } from '@/shared/config';

import {
	getInvitationImagePath,
	getInvitationPath,
	getInvitationTitle,
	invitationImageSize,
} from '../invite/invitation';

const invitationSheetId = 'home-invitation-sheet';
const invitationName = '홍길동';
const kakaoJavaScriptKey = env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY;

interface KakaoShareSdk {
	init: (key: string) => void;
	isInitialized: () => boolean;
	Share: {
		sendDefault: (message: {
			objectType: 'feed';
			content: {
				title: string;
				description: string;
				imageUrl: string;
				imageWidth: number;
				imageHeight: number;
				link: { mobileWebUrl: string; webUrl: string };
			};
			buttons: { title: string; link: { mobileWebUrl: string; webUrl: string } }[];
		}) => void | Promise<void>;
	};
}

export function HomeInvitationSheet() {
	const invitationId = useRef<string | null>(null);

	const handleShareOnKakaoTalk = async () => {
		try {
			const kakao = (window as Window & { Kakao?: KakaoShareSdk }).Kakao;

			if (!kakao) {
				throw new Error('Kakao SDK unavailable');
			}

			if (!kakao.isInitialized()) {
				if (!kakaoJavaScriptKey) {
					throw new Error('Kakao JavaScript key unavailable');
				}

				kakao.init(kakaoJavaScriptKey);
			}

			const id = (invitationId.current ??= crypto.randomUUID?.() ?? createUuidOnHttp());
			const url = new URL(getInvitationPath(id, invitationName), window.location.origin).href;
			const link = { mobileWebUrl: url, webUrl: url };

			const imageUrl = new URL(getInvitationImagePath(id, invitationName), window.location.origin);

			await kakao.Share.sendDefault({
				objectType: 'feed',
				content: {
					title: getInvitationTitle(invitationName),
					description:
						'내 롤링페이퍼에 너의 흔적을 남겨줘! 너도 만들면 나도 한 줄 남기러 갈게 ㅎㅎ',
					imageUrl: imageUrl.href,
					imageWidth: invitationImageSize.width,
					imageHeight: invitationImageSize.height,
					link,
				},
				buttons: [{ title: '초대장 열기', link }],
			});
		} catch {
			toast.error('카카오톡 공유를 열 수 없어요');
		}
	};

	const handleCopyLink = async (event: MouseEvent<HTMLButtonElement>) => {
		const button = event.currentTarget;

		try {
			const id = (invitationId.current ??= crypto.randomUUID?.() ?? createUuidOnHttp());
			const url = new URL(getInvitationPath(id, invitationName), window.location.origin).href;

			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(url);
			} else if (!copyOnHttp(url, button)) {
				throw new Error('Clipboard copy failed');
			}

			toast.success('링크를 복사했어요');
		} catch {
			toast.error('링크를 복사할 수 없어요');
		}
	};

	return (
		<Drawer noBodyStyles repositionInputs={false}>
			{kakaoJavaScriptKey ? (
				<Script
					src="https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js"
					integrity="sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj"
					crossOrigin="anonymous"
				/>
			) : null}
			<DrawerTrigger asChild aria-controls={invitationSheetId}>
				<Button type="button" variant="navy">
					초대장 보내기
				</Button>
			</DrawerTrigger>
			<DrawerContent
				id={invitationSheetId}
				className="mx-auto max-w-lg rounded-t-[1.25rem] pb-[max(1.875rem,var(--spacing-safe-area-bottom))] data-[vaul-drawer-direction=bottom]:right-(--removed-body-scroll-bar-size,0px)"
			>
				<div
					aria-hidden="true"
					className="mx-auto mt-5 h-1 w-12 shrink-0 rounded-full bg-background-heavy"
				/>
				<DrawerHeader
					showCloseButton={false}
					className="items-start gap-2 px-4 pt-5 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left"
				>
					<DrawerTitle className="text-xl font-bold">초대장 보내기</DrawerTitle>
					<DrawerDescription>
						친구가 링크로 들어와 내게 롤링페이퍼를 써줄 수 있어요
					</DrawerDescription>
				</DrawerHeader>
				<div className="flex justify-center gap-6 px-4 pt-5">
					<button
						type="button"
						onClick={handleShareOnKakaoTalk}
						className="flex flex-col items-center gap-2 text-sm text-label-tertiary"
					>
						<span className="bg-kakao grid size-14 place-items-center rounded-full pt-0.75">
							<Image src="/kakao-share.png" alt="" width={31} height={31} />
						</span>
						카카오톡
					</button>
					<button
						type="button"
						onClick={handleCopyLink}
						className="flex flex-col items-center gap-2 text-sm text-label-tertiary"
					>
						<span className="text-rp-night-900 grid size-14 place-items-center rounded-full border border-line-normal bg-background-normal">
							<LinkIcon />
						</span>
						링크 복사
					</button>
				</div>
			</DrawerContent>
		</Drawer>
	);
}

function createUuidOnHttp() {
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	const view = new DataView(bytes.buffer);
	view.setUint8(6, (view.getUint8(6) & 0x0f) | 0x40);
	view.setUint8(8, (view.getUint8(8) & 0x3f) | 0x80);

	const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

	return [
		hex.slice(0, 8),
		hex.slice(8, 12),
		hex.slice(12, 16),
		hex.slice(16, 20),
		hex.slice(20),
	].join('-');
}

function copyOnHttp(url: string, button: HTMLButtonElement) {
	const field = document.createElement('textarea');
	field.value = url;
	field.readOnly = true;
	field.tabIndex = -1;
	field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;font-size:16px';
	const container = button.closest('[role="dialog"]') ?? document.body;
	container.append(field);

	try {
		field.focus({ preventScroll: true });
		field.select();
		field.setSelectionRange(0, url.length);
		// 휴대폰 LAN HTTP에서는 Clipboard API를 사용할 수 없음.
		return document.execCommand('copy');
	} finally {
		field.remove();
		button.focus({ preventScroll: true });
	}
}
