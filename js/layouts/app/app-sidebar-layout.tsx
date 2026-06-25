import { AppContent } from '@free/components/app-content';
import { AppShell } from '@free/components/app-shell';
import { AppSidebarHeader } from '@free/components/app-sidebar-header';
import { SettingsDialogProvider } from '@free/contexts/settings-dialog-context';
import { useFlashToast } from '@free/hooks/use-flash-toast';
import type { AppLayoutProps } from '@free/types';
import { AppSidebar } from '@/components/app-sidebar';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    useFlashToast();

    return (
        <SettingsDialogProvider>
            <AppShell variant="sidebar">
                <AppSidebar />
                <AppContent variant="sidebar" className="overflow-x-hidden">
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />
                    {children}
                </AppContent>
            </AppShell>
        </SettingsDialogProvider>
    );
}
