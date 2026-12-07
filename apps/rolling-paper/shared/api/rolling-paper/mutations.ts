import { mutationOptions } from '@tanstack/react-query';

import { rollingPaperService } from './service';

export const rollingPaperMutations = {
	createInvite: mutationOptions({
		mutationFn: rollingPaperService.createInvite,
	}),
};
