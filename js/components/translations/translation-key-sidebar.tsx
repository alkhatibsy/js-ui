import BaseTranslationKeySidebar from '@free/components/translations/translation-key-sidebar';
import type { SidebarSectionState } from '@free/components/translations/translation-key-sidebar';
import type { TranslationKey } from '@free/types';
import { SidebarCodeSection } from '@/components/translations/sidebar-code-section';
import { SidebarQualitySection } from '@/components/translations/sidebar-quality-section';
import type {
    QualityCheck,
    QualityIssue,
} from '@/pages/translations/phrases/edit';

interface TranslationKeySidebarProps {
    translationKey: TranslationKey;
    status?: string;
    qualityIssues?: QualityIssue[];
    qualityChecks?: QualityCheck[];
    translationIsEmpty?: boolean;
}

export default function TranslationKeySidebar({
    translationKey,
    status,
    qualityIssues = [],
    qualityChecks = [],
    translationIsEmpty,
}: TranslationKeySidebarProps) {
    return (
        <BaseTranslationKeySidebar
            translationKey={translationKey}
            status={status}
            extraSections={({
                sections,
                toggleSection,
            }: SidebarSectionState) => (
                <>
                    <SidebarQualitySection
                        qualityIssues={qualityIssues}
                        qualityChecks={qualityChecks}
                        translationIsEmpty={translationIsEmpty}
                        isOpen={sections.quality ?? true}
                        onToggle={() => toggleSection('quality')}
                    />
                    <SidebarCodeSection
                        translationKeyId={translationKey.id}
                        isOpen={sections.code ?? false}
                        onToggle={() => toggleSection('code')}
                    />
                </>
            )}
        />
    );
}
