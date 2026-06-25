import { apiGet } from '@free/lib/api';
import { useEffect, useState } from 'react';
import { providers as providersRoute } from '@/routes/ltu/ai';

interface ProviderData {
    providers: string[];
    default: string;
}

export function useAvailableProviders(enabled: boolean = true) {
    const [availableProviders, setAvailableProviders] = useState<string[]>([]);
    const [selectedProvider, setSelectedProvider] = useState('');
    const [defaultProvider, setDefaultProvider] = useState('');

    useEffect(() => {
        if (!enabled) return;

        apiGet<ProviderData>(providersRoute.url())
            .then((data) => {
                setAvailableProviders(data.providers ?? []);
                setDefaultProvider(data.default ?? '');
                setSelectedProvider((prev) =>
                    !prev || !data.providers.includes(prev)
                        ? data.default
                        : prev,
                );
            })
            .catch((e) => console.warn('Failed to load AI providers:', e));
    }, [enabled]);

    return {
        availableProviders,
        selectedProvider,
        setSelectedProvider,
        defaultProvider,
    };
}
