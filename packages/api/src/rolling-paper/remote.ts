import { http } from '../http';
import type { RollingPaperEventResponse } from './types';

export const rollingPaper = {
	getEvent: () => {
		return http.get<RollingPaperEventResponse>('v1/rolling-papers/event');
	},
};
