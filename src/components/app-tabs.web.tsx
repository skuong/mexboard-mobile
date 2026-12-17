import clsx from 'clsx';
import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Inbox, type LucideIcon, MonitorSmartphone, Settings } from 'lucide-react-native';
import type { ComponentRef, Ref } from 'react';
import { Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type TabButtonProps = TabTriggerSlotProps & { icon: LucideIcon; label: string };

function TabButton({ icon: Icon, label, isFocused, ref, ...pressableProps }: TabButtonProps) {
	const colors = useThemeColors();

	return (
		<Pressable
			{...pressableProps}
			// expo-router types this ref against the old class-based View; on RN 0.88 the host element is ReactNativeElement.
			ref={ref as unknown as Ref<ComponentRef<typeof Pressable>>}
			className="w-20 items-center gap-1 pt-2.5"
		>
			<Icon size={24} strokeWidth={1.75} color={isFocused ? colors.foreground : colors.subtle} />
			<Text
				className={clsx('text-[11px] font-medium', isFocused ? 'text-foreground' : 'text-subtle')}
			>
				{label}
			</Text>
		</Pressable>
	);
}

/** Web stand-in for the native tab bar, so the app can be previewed in a browser. */
export function AppTabs() {
	return (
		<Tabs className="flex-1">
			<TabSlot />
			<TabList className="h-20 flex-row justify-around border-t border-border bg-background">
				<TabTrigger name="index" href="/" asChild>
					<TabButton icon={Inbox} label="Inbox" />
				</TabTrigger>
				<TabTrigger name="devices" href="/devices" asChild>
					<TabButton icon={MonitorSmartphone} label="Devices" />
				</TabTrigger>
				<TabTrigger name="settings" href="/settings" asChild>
					<TabButton icon={Settings} label="Settings" />
				</TabTrigger>
			</TabList>
		</Tabs>
	);
}
