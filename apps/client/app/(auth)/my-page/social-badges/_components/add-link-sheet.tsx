'use client';

import { type FormEvent, useId, useState } from 'react';
import {
	Button,
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerTitle,
	Input,
} from '@dpm-core/shared';

import { useAppConfig } from '@/providers/app-config-provider';

import { SocialBadgeLogo } from '../../_components/social-badge-logo';
import { type SocialLink, validateLinkInput } from '../../_lib/social-badge';

interface AddLinkSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	addedLinks: SocialLink[];
	onAdd: (link: SocialLink) => void;
}

/** 주소를 붙여 넣으면 서비스를 알아보고 미리보기를 보여주는 시트 */
export const AddLinkSheet = ({ open, onOpenChange, addedLinks, onAdd }: AddLinkSheetProps) => {
	const { isApp } = useAppConfig();

	return (
		// 시트를 열자마자 주소를 붙여 넣을 수 있게 입력란에 포커스를 둬요.
		// oxlint-disable-next-line jsx-a11y/no-autofocus
		<Drawer open={open} onOpenChange={onOpenChange} autoFocus repositionInputs={!isApp}>
			<DrawerContent className="mx-auto max-w-lg bg-background-normal pt-3">
				<div className="mx-auto h-1 w-10 shrink-0 rounded-xs bg-background-heavy" />
				<AddLinkForm
					addedLinks={addedLinks}
					onAdd={(link) => {
						onAdd(link);
						onOpenChange(false);
					}}
				/>
			</DrawerContent>
		</Drawer>
	);
};

const AddLinkForm = ({ addedLinks, onAdd }: Pick<AddLinkSheetProps, 'addedLinks' | 'onAdd'>) => {
	const [input, setInput] = useState('');
	const messageId = useId();
	const result = validateLinkInput(input, addedLinks);
	const isError = result.status === 'error';

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (result.status === 'valid') onAdd(result.link);
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="flex flex-col px-4 pb-[var(--safe-area-inset-bottom)]"
			noValidate
		>
			<div className="flex flex-col gap-4 py-4">
				<DrawerTitle className="font-bold text-label-normal">링크 추가</DrawerTitle>
				<div className="flex flex-col gap-2">
					<Input
						type="url"
						variant="line"
						aria-label="링크 주소"
						aria-invalid={isError}
						aria-describedby={messageId}
						placeholder="https://"
						autoCapitalize="none"
						autoCorrect="off"
						autoComplete="off"
						spellCheck={false}
						value={input}
						onChange={(event) => setInput(event.target.value)}
						className="focus:aria-invalid:border-red-400"
					/>
					<DrawerDescription asChild>
						<p
							id={messageId}
							aria-live="polite"
							className={
								isError
									? 'flex items-center gap-1 text-caption1 font-medium text-[#F04452]'
									: 'text-caption1 font-medium text-label-tertiary'
							}
						>
							{isError ? (
								<>
									<ErrorIcon />
									{result.message}
								</>
							) : (
								'나를 표현할 수 있는 링크나 포트폴리오 주소를 붙여 넣어 주세요'
							)}
						</p>
					</DrawerDescription>
				</div>
			</div>
			{result.status === 'valid' ? <LinkPreview link={result.link} /> : null}
			<div className="py-4">
				<Button
					type="submit"
					variant="secondary"
					size="lg"
					className="w-full"
					disabled={result.status !== 'valid'}
				>
					추가
				</Button>
			</div>
		</form>
	);
};

const LinkPreview = ({ link }: { link: SocialLink }) => (
	<section
		aria-label="링크 미리보기"
		className="flex items-center gap-3 rounded-xl bg-background-subtle px-4 py-3"
	>
		<SocialBadgeLogo link={link} />
		<div className="min-w-0 flex-1">
			<p className="truncate text-body2 font-semibold text-label-normal">{link.title}</p>
			<p className="truncate text-caption1 font-medium text-label-tertiary">
				{link.service ? link.address : '일반 링크'}
			</p>
		</div>
	</section>
);

const ErrorIcon = () => (
	<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
		<circle cx="7" cy="7" r="5.8" stroke="currentColor" strokeWidth="1.2" />
		<path d="M7 4V7.4M7 9.6V9.7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
	</svg>
);
