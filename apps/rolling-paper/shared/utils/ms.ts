const MILLI_SECOND = 1000;

export const ms = {
	seconds: (seconds: number) => seconds * MILLI_SECOND,
	minutes: (minutes: number) => minutes * ms.seconds(60),
	hours: (hours: number) => hours * ms.minutes(60),
};
