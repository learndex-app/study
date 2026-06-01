import type { LucideIcon } from 'lucide-react';
import { BookOpen, LayoutDashboard, Settings } from 'lucide-react';
import type { MessageKey } from '../i18n/translate';

export type AppView = 'dashboard' | 'study' | 'settings';

export interface NavItem {
  view: AppView;
  labelKey: MessageKey;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { view: 'dashboard', labelKey: 'nav.home', icon: LayoutDashboard },
  { view: 'study', labelKey: 'nav.study', icon: BookOpen },
  { view: 'settings', labelKey: 'nav.settings', icon: Settings },
];
