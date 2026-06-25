import { usePage } from '@inertiajs/react';
import { AppSidebar as BaseAppSidebar } from '@free/components/app-sidebar';
import {
    Book2,
    ChartSquare,
    ClockCircle,
    Code,
    History,
    Magnifer,
    ShieldCheck,
    Stars,
} from '@free/lib/icons';
import type { NavItem, SharedData } from '@free/types';
import { index as activityIndex } from '@/routes/ltu/activity';
import { index as aiSettingsIndex } from '@/routes/ltu/ai-settings';
import { index as analyticsIndex } from '@/routes/ltu/analytics';
import { index as glossaryIndex } from '@/routes/ltu/glossary';
import { index as hardcodedIndex } from '@/routes/ltu/hardcoded';
import { index as historyIndex } from '@/routes/ltu/history';
import { index as qualityReportIndex } from '@/routes/ltu/quality-report';
import { index as reviewsIndex } from '@/routes/ltu/reviews';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const isAdmin = ['owner', 'admin'].includes(auth.role ?? '');
    const canReview = ['owner', 'admin', 'reviewer'].includes(auth.role ?? '');

    const proNavItems: NavItem[] = [
        ...(isAdmin
            ? [
                  {
                      title: 'Analytics',
                      href: analyticsIndex().url,
                      icon: ChartSquare,
                  },
                  {
                      title: 'AI Settings',
                      href: aiSettingsIndex().url,
                      icon: Stars,
                  },
                  { title: 'Glossary', href: glossaryIndex().url, icon: Book2 },
                  {
                      title: 'Hardcoded Text',
                      href: hardcodedIndex().url,
                      icon: Code,
                  },
                  {
                      title: 'Quality Report',
                      href: qualityReportIndex().url,
                      icon: ShieldCheck,
                  },
                  { title: 'History', href: historyIndex().url, icon: History },
              ]
            : []),
        ...(canReview
            ? [
                  {
                      title: 'Review Queue',
                      href: reviewsIndex().url,
                      icon: Magnifer,
                  },
              ]
            : []),
        ...(isAdmin
            ? [
                  {
                      title: 'Activity Log',
                      href: activityIndex().url,
                      icon: ClockCircle,
                  },
              ]
            : []),
    ];

    return (
        <BaseAppSidebar
            extraNavItems={proNavItems}
            showUpgradeBanner={false}
            reportBugUrl="https://github.com/MohmmedAshraf/laravel-translations-pro-issues/issues/new"
        />
    );
}
