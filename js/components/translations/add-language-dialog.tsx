import {
    AddLanguageDialog as BaseAddLanguageDialog,
    type AvailableLanguage,
} from '@free/components/translations/add-language-dialog';
import { Checkbox } from '@free/components/ui/checkbox';
import { Stars } from '@free/lib/icons';
import * as React from 'react';

export type { AvailableLanguage };

export function AddLanguageDialog({
    availableLanguages,
    totalKeys,
    trigger,
}: {
    availableLanguages: AvailableLanguage[];
    totalKeys: number;
    trigger: React.ReactNode;
}) {
    const [autoTranslate, setAutoTranslate] = React.useState(false);

    const autoTranslateCard = (
        <AutoTranslateCard
            checked={autoTranslate}
            onCheckedChange={setAutoTranslate}
            totalKeys={totalKeys}
        />
    );

    return (
        <BaseAddLanguageDialog
            availableLanguages={availableLanguages}
            trigger={trigger}
            extraBrowseContent={autoTranslateCard}
            extraCustomContent={autoTranslateCard}
            onBrowseTransform={() => ({ auto_translate: autoTranslate })}
            onCustomTransform={() => ({ auto_translate: autoTranslate })}
            onReset={() => setAutoTranslate(false)}
        />
    );
}

function AutoTranslateCard({
    checked,
    onCheckedChange,
    totalKeys,
}: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    totalKeys: number;
}) {
    return (
        <label
            className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors ${
                checked
                    ? 'border-primary/50 bg-primary/5 dark:border-primary/40 dark:bg-primary/10'
                    : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700'
            }`}
        >
            <Checkbox
                checked={checked}
                onCheckedChange={(v) => onCheckedChange(v === true)}
                className="sr-only mt-0.5"
            />
            <div className="flex flex-1 items-center gap-3">
                <Stars className="size-8 text-primary" />
                <div className="flex-col">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                            Auto-translate with AI
                        </span>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {checked && totalKeys > 0
                            ? `${totalKeys.toLocaleString()} keys per language will be translated.`
                            : 'Automatically translate all keys from source language.'}
                    </p>
                </div>
            </div>
        </label>
    );
}
