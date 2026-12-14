import type { ComponentProps } from 'react';

type IconProps = Omit<ComponentProps<'svg'>, 'children'>;

/** 앱바 · 내 커피챗 */
export const MyCoffeeChatIcon = (props: IconProps) => (
	<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true" {...props}>
		<path
			d="M13 23.5C18.799 23.5 23.5 18.799 23.5 13C23.5 7.20101 18.799 2.5 13 2.5C7.20101 2.5 2.5 7.20101 2.5 13C2.5 18.799 7.20101 23.5 13 23.5Z"
			fill="currentColor"
		/>
		<path
			d="M13 14.2C14.9882 14.2 16.6 12.5882 16.6 10.6C16.6 8.61178 14.9882 7 13 7C11.0118 7 9.40002 8.61178 9.40002 10.6C9.40002 12.5882 11.0118 14.2 13 14.2Z"
			fill="white"
		/>
		<path
			d="M6.90002 20.3C8.30002 17.8 10.5 16.6 13 16.6C15.5 16.6 17.7 17.8 19.1 20.3C17.5 21.8 15.4 22.6 13 22.6C10.6 22.6 8.50002 21.8 6.90002 20.3Z"
			fill="white"
		/>
	</svg>
);

/** 앱바 · 알림 */
export const NotificationIcon = (props: IconProps) => (
	<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
		<path
			d="M14 4.20001C10.4 4.20001 7.7 7.00001 7.7 10.6V14.4L5.9 17.6C5.5 18.3 6 19.1 6.8 19.1H21.2C22 19.1 22.5 18.3 22.1 17.6L20.3 14.4V10.6C20.3 7.00001 17.6 4.20001 14 4.20001Z"
			fill="currentColor"
		/>
		<path
			d="M11.4 20.7H16.6C16.6 22.2 15.4 23.4 14 23.4C12.6 23.4 11.4 22.2 11.4 20.7Z"
			fill="currentColor"
		/>
	</svg>
);
