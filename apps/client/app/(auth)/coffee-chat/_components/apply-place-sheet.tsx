'use client';

import { useState } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@dpm-core/shared';

import { MapPinIcon } from '@/components/coffee-chat/icons';

import { APPLY_PLACE_MAX_LENGTH } from '../_lib/apply';
import { MOCK_APPLY_PLACES } from '../_lib/mock-apply-places';

interface ApplyPlaceSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	value: string;
	onSelect: (place: string) => void;
}

export const ApplyPlaceSheet = ({ open, onOpenChange, value, onSelect }: ApplyPlaceSheetProps) => (
	<Drawer open={open} onOpenChange={onOpenChange}>
		<DrawerContent className="max-h-[92dvh] rounded-t-3xl bg-white">
			{open ? (
				<ApplyPlaceSearch
					initialQuery={value}
					onSelect={(place) => {
						onSelect(place);
						onOpenChange(false);
					}}
				/>
			) : null}
		</DrawerContent>
	</Drawer>
);

const ApplyPlaceSearch = ({
	initialQuery,
	onSelect,
}: {
	initialQuery: string;
	onSelect: (place: string) => void;
}) => {
	const [query, setQuery] = useState(initialQuery);
	const name = query.trim();
	const matches = name
		? MOCK_APPLY_PLACES.filter((place) => `${place.name} ${place.address}`.includes(name))
		: [];

	return (
		<div className="flex flex-col gap-4 overflow-y-auto px-5 pt-4 pb-[calc(24px+var(--safe-area-inset-bottom))]">
			<DrawerTitle className="text-title2 font-bold text-gray-900">장소 검색</DrawerTitle>
			<DrawerDescription className="sr-only">
				검색 결과에서 고르거나 입력한 이름으로 등록할 수 있어요.
			</DrawerDescription>
			<input
				aria-label="장소 이름"
				type="search"
				value={query}
				maxLength={APPLY_PLACE_MAX_LENGTH}
				placeholder="장소 이름을 입력해 주세요"
				onChange={(event) => setQuery(event.target.value)}
				className="h-12 shrink-0 rounded-xl border border-gray-300 px-4 text-body1 text-gray-900"
			/>
			{name ? (
				<ul className="divide-y divide-gray-100">
					<li>
						<button
							type="button"
							onClick={() => onSelect(name)}
							className="w-full px-2 py-3 text-left"
						>
							<span className="block text-body1 font-semibold break-words text-gray-900">
								{name}
							</span>
							<span className="text-body2 text-gray-500">입력한 이름으로 등록</span>
						</button>
					</li>
					{matches.map(({ name: placeName, address }) => (
						<li key={placeName}>
							<button
								type="button"
								onClick={() => onSelect(placeName)}
								className="flex w-full items-start gap-2 px-2 py-3 text-left"
							>
								<MapPinIcon className="mt-0.5 shrink-0 text-gray-500" />
								<span>
									<span className="block text-body1 font-semibold text-gray-900">{placeName}</span>
									<span className="text-body2 text-gray-500">{address}</span>
								</span>
							</button>
						</li>
					))}
				</ul>
			) : null}
			{name && matches.length === 0 ? (
				<output className="py-4 text-center text-body2 text-gray-500">검색 결과가 없어요.</output>
			) : null}
		</div>
	);
};
