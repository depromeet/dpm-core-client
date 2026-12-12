const announcementTypes = new Set([
	'ANNOUNCEMENT_NEW',
	'ANNOUNCEMENT_REMIND',
	'ASSIGNMENT_NEW',
	'ASSIGNMENT_SUBMIT_REQUEST',
	'ASSIGNMENT_SUBMIT_REQUEST_TO_MEMBERS',
	'ASSIGNMENT_DUE_24H',
	'ASSIGNMENT_DUE_12H',
	'ASSIGNMENT_DUE_1H',
]);

function toId(value: unknown): number | null {
	const id = typeof value === 'string' ? Number(value) : value;
	return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null;
}

type NotificationDestination =
	| { kind: 'web'; href: string }
	| { kind: 'rollingPaperHome'; href: '/' }
	| { kind: 'stack'; stack: 'rollingPaper'; params: { rollingPaperId: number } };

export function getNotificationDestination(
	data: Record<string, unknown> | null | undefined,
): NotificationDestination | null {
	const type = data?.type;
	if (typeof type !== 'string') {
		return null;
	}

	if (announcementTypes.has(type)) {
		const id = toId(data?.announcementId);
		return id === null ? null : { kind: 'web', href: `/announcement/${id}` };
	}

	switch (type) {
		case 'ROLLING_PAPER_TEAM_NUDGE':
			return { kind: 'rollingPaperHome', href: '/' };
		case 'ROLLING_PAPER_RECEIVED':
		case 'ROLLING_PAPER_REPLIED': {
			const rawId = data?.rollingPaperId;
			if (typeof rawId === 'string' && !/^[1-9]\d*$/.test(rawId)) {
				return null;
			}

			const rollingPaperId = toId(rawId);
			return rollingPaperId === null
				? null
				: { kind: 'stack', stack: 'rollingPaper', params: { rollingPaperId } };
		}
		case 'SESSION_DAY_BEFORE': {
			const id = toId(data?.sessionId);
			return id === null ? null : { kind: 'web', href: `/session/${id}` };
		}
		case 'SESSION_FEEDBACK_OPENED': {
			const id = toId(data?.sessionId);
			return id === null ? null : { kind: 'web', href: `/session/${id}/feedback` };
		}
		case 'ATTENDANCE_STARTED':
			return { kind: 'web', href: '/' };
		default:
			return null;
	}
}
