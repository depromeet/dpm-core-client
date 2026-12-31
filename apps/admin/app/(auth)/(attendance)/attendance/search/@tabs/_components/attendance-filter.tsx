'use client';

import { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { AttendanceStatus } from '@dpm-core/api';
import {
	Button,
	Checkbox,
	ChevronDown,
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	FilterChip,
	Label,
	XCircle,
} from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { useCustomSearchParams } from '@/hooks/useCustomSearchParams';
import { getAttendanceStatusLabel } from '@/lib/attendance/status';
import { useAuth } from '@/providers/auth-provider';

const ATTENDANCE_FILTER = [
	{ label: '출석', value: 'PRESENT' },
	{ label: '지각', value: 'LATE' },
	{ label: '인정', value: 'EXCUSED_ABSENT' },
	{ label: '결석', value: 'ABSENT' },
	{ label: '미출석', value: 'PENDING' },
] as const;
const TEAM_FILTER = ['1', '2', '3', '4', '5', '6'];

function getAttendanceFilterLabel(selectedAttendanceStatuses: string[]) {
	if (selectedAttendanceStatuses.length === 0) return '출석 상태별';
	if (selectedAttendanceStatuses.length === 1)
		return getAttendanceStatusLabel(selectedAttendanceStatuses[0] as AttendanceStatus);
	return `${getAttendanceStatusLabel(selectedAttendanceStatuses[0] as AttendanceStatus)} 외 ${selectedAttendanceStatuses.length - 1}`;
}

function getTeamsFilterLabel(selectedTeams: string[]) {
	if (selectedTeams.length === 0) return '팀별';

	if (selectedTeams.length === 1) return `${selectedTeams[0]}팀`;
	return `${selectedTeams[0]}팀 외 ${selectedTeams.length - 1}`;
}

export const AttendanceFilter = () => {
	const customSearchParams = useCustomSearchParams();
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const { user } = useAuth();

	const filterChipRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const teamsFilterChipRefs = useRef<(HTMLButtonElement | null)[]>([]);

	const myTeamNumber = user?.teamNumber?.toString() ?? '';
	const selectedTeams = customSearchParams.get('teams')?.split(',').filter(Boolean) ?? [];

	// "내 팀만 보기" 체크 상태: teams 필터에 내 팀 번호만 있을 때
	const isMyTeamOnly = selectedTeams.length === 1 && selectedTeams[0] === myTeamNumber;

	const handleMyTeamToggle = (checked: boolean) => {
		if (checked) {
			// 내 팀만 보기 체크: teams 필터에 내 팀 번호 설정
			customSearchParams.update(
				{
					teams: myTeamNumber,
				},
				'REPLACE',
			);
		} else {
			// 내 팀만 보기 해제: teams 필터 제거
			customSearchParams.update(
				{
					teams: '',
				},
				'REPLACE',
			);
		}
	};

	const handleSelectFilter = () => {
		const filterChipIds = filterChipRefs.current
			.filter((chip) => chip?.ariaChecked === 'true')
			.map((chip) => chip?.id);

		const teamFilterChipIds = teamsFilterChipRefs.current
			.filter((chip) => chip?.ariaChecked === 'true')
			.map((chip) => chip?.id);

		customSearchParams.update(
			{
				statuses: filterChipIds.toString(),
				teams: teamFilterChipIds.toString(),
			},
			'REPLACE',
		);
	};

	const selectedAttendanceStatuses =
		customSearchParams.get('statuses')?.split(',').filter(Boolean) ?? [];

	const attendanceFilterLabel = getAttendanceFilterLabel(selectedAttendanceStatuses);

	const teamsFilterLabel = getTeamsFilterLabel(selectedTeams);

	return (
		<>
			{/* Mobile view (< 768px) */}
			<div className="flex items-center justify-between md:hidden">
				<Drawer>
					<div className="flex gap-2">
						<DrawerTrigger asChild>
							<Button
								size="none"
								className={cn(
									'gap-1 rounded-lg border border-line-normal bg-background-normal px-2.5 py-1 text-body2 font-normal text-label-assistive hover:bg-inherit',
									attendanceFilterLabel !== '출석 상태별' &&
										'border-primary-normal text-primary-normal',
								)}
							>
								{attendanceFilterLabel}
								<ChevronDown />
							</Button>
						</DrawerTrigger>
						<DrawerTrigger asChild>
							<Button
								size="none"
								className={cn(
									'gap-1 rounded-lg border border-line-normal bg-background-normal px-2.5 py-1 text-body2 font-normal text-label-assistive hover:bg-inherit',
									teamsFilterLabel !== '팀별' && 'border-primary-normal text-primary-normal',
								)}
							>
								{teamsFilterLabel}
								<ChevronDown />
							</Button>
						</DrawerTrigger>
					</div>
					<DrawerContent className="w-full">
						<DrawerHeader>
							<DrawerTitle>필터</DrawerTitle>
						</DrawerHeader>
						<div className="mt-8 px-6">
							<p className="mb-2 text-body1 font-semibold text-label-normal">출석 상태별</p>
							<div className="flex flex-wrap gap-2">
								{ATTENDANCE_FILTER.map((chip, index) => {
									const selected = customSearchParams
										.get('statuses')
										?.split(',')
										.includes(chip.value);
									return (
										<FilterChip
											key={chip.value}
											id={chip.value}
											defaultChecked={selected}
											ref={(el) => {
												filterChipRefs.current[index] = el;
											}}
										>
											{chip.label}
										</FilterChip>
									);
								})}
							</div>
						</div>
						<div className="mt-7.5 mb-40 px-6">
							<p className="mb-2 text-body1 font-semibold text-label-normal">팀별</p>
							<div className="flex flex-wrap gap-2">
								{TEAM_FILTER.map((chip, index) => {
									const selected = customSearchParams.get('teams')?.split(',').includes(chip);
									return (
										<FilterChip
											key={chip}
											id={chip}
											defaultChecked={selected}
											ref={(el) => {
												teamsFilterChipRefs.current[index] = el;
											}}
										>
											{chip}팀
										</FilterChip>
									);
								})}
							</div>
						</div>
						<DrawerFooter className="flex flex-row gap-2 px-4 py-3">
							<DrawerClose asChild>
								<Button
									variant="none"
									size="none"
									className="flex items-center rounded-lg bg-background-strong p-3.5"
									onClick={() =>
										customSearchParams.update(
											{
												statuses: '',
												teams: '',
											},
											'REPLACE',
										)
									}
								>
									<RotateCw className="size-5 text-gray-400" />
								</Button>
							</DrawerClose>
							<DrawerClose asChild>
								<Button
									className="flex-1 rounded-lg"
									size="lg"
									variant="secondary"
									onClick={handleSelectFilter}
								>
									적용하기
								</Button>
							</DrawerClose>
						</DrawerFooter>
					</DrawerContent>
				</Drawer>

				<div className="flex items-center gap-1.5">
					<Checkbox
						id="my-team-mobile"
						checked={isMyTeamOnly}
						onCheckedChange={handleMyTeamToggle}
						className="size-4 cursor-pointer rounded-sm border-line-normal text-gray-0 shadow-none data-[state=checked]:bg-primary-normal"
					/>
					<Label
						htmlFor="my-team-mobile"
						className="cursor-pointer text-body2 font-normal text-label-assistive"
					>
						내 팀만 보기
					</Label>
				</div>
			</div>

			{/* Desktop view (>= 768px) */}
			<div className="hidden items-center gap-2 md:flex">
				<div
					className={cn(
						'flex cursor-pointer items-center gap-1.5 rounded-lg border bg-white px-4 py-[9px]',
						isMyTeamOnly ? 'border-primary-normal' : 'border-line-subtle',
					)}
					onClick={() => handleMyTeamToggle(!isMyTeamOnly)}
				>
					<Checkbox
						id="my-team-desktop"
						checked={isMyTeamOnly}
						onCheckedChange={handleMyTeamToggle}
						className="size-4 cursor-pointer rounded-sm border-line-normal text-gray-0 shadow-none data-[state=checked]:bg-primary-normal"
					/>
					<Label
						htmlFor="my-team-desktop"
						className="cursor-pointer text-body2 font-normal text-label-assistive"
					>
						내 팀만 보기
					</Label>
				</div>

				<DropdownMenu modal={false} open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
					<div className="flex gap-2">
						<DropdownMenuTrigger asChild>
							<Button
								size="none"
								className={cn(
									'h-10 gap-1 rounded-lg border border-line-subtle bg-white px-4 py-2.5 text-body2 font-normal text-label-assistive hover:bg-inherit',
									attendanceFilterLabel !== '출석 상태별' &&
										'border-primary-normal text-primary-normal',
								)}
							>
								{attendanceFilterLabel}
								<ChevronDown className="size-3" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuTrigger asChild>
							<Button
								size="none"
								className={cn(
									'h-10 gap-1 rounded-lg border border-line-subtle bg-white px-4 py-2.5 text-body2 font-normal text-label-assistive hover:bg-inherit',
									teamsFilterLabel !== '팀별' && 'border-primary-normal text-primary-normal',
								)}
							>
								{teamsFilterLabel}
								<ChevronDown className="size-3" />
							</Button>
						</DropdownMenuTrigger>
					</div>

					<DropdownMenuContent
						align="end"
						alignOffset={0}
						sideOffset={6}
						className="rounded-xl border-none bg-background-normal px-4 py-5 shadow-[0_-4px_21.1px_0_rgba(0,0,0,0.12)]"
					>
						<div className="flex items-center justify-between">
							<DropdownMenuLabel className="p-0 text-title2 font-semibold">필터</DropdownMenuLabel>
							<XCircle className="cursor-pointer" onClick={() => setIsDropdownOpen(false)} />
						</div>
						<div className="mt-8">
							<p className="mb-2 text-body1 font-semibold text-label-normal">출석 상태별</p>
							<div className="flex flex-wrap gap-2">
								{ATTENDANCE_FILTER.map((chip, index) => {
									const selected = customSearchParams
										.get('statuses')
										?.split(',')
										.includes(chip.value);
									return (
										<FilterChip
											key={chip.value}
											id={chip.value}
											defaultChecked={selected}
											ref={(el) => {
												filterChipRefs.current[index] = el;
											}}
										>
											{chip.label}
										</FilterChip>
									);
								})}
							</div>
						</div>
						<div className="mt-7.5 mb-8">
							<p className="mb-2 text-body1 font-semibold text-label-normal">팀별</p>
							<div className="flex flex-wrap gap-2">
								{TEAM_FILTER.map((chip, index) => {
									const selected = customSearchParams.get('teams')?.split(',').includes(chip);
									return (
										<FilterChip
											key={chip}
											id={chip}
											defaultChecked={selected}
											ref={(el) => {
												teamsFilterChipRefs.current[index] = el;
											}}
										>
											{chip}팀
										</FilterChip>
									);
								})}
							</div>
						</div>

						<div className="flex gap-2">
							<DropdownMenuItem asChild>
								<Button
									variant="none"
									size="none"
									className="flex items-center rounded-lg bg-background-strong p-3.5"
									onClick={() =>
										customSearchParams.update(
											{
												statuses: '',
												teams: '',
											},
											'REPLACE',
										)
									}
								>
									<RotateCw className="size-5 text-gray-400" />
								</Button>
							</DropdownMenuItem>

							<DropdownMenuItem asChild>
								<Button
									className="flex-1 rounded-lg"
									size="lg"
									variant="secondary"
									onClick={handleSelectFilter}
								>
									적용하기
								</Button>
							</DropdownMenuItem>
						</div>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</>
	);
};
