export interface RollingPaperEventResponse {
	startAt: string;
	endAt: string;
	status: 'BEFORE' | 'OPEN' | 'CLOSED';
	serverNow: string;
}
