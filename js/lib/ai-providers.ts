import { type ComponentType, type SVGAttributes } from 'react';
import ProviderAnthropic from '@/components/icons/provider-anthropic';
import ProviderCohere from '@/components/icons/provider-cohere';
import ProviderDeepseek from '@/components/icons/provider-deepseek';
import ProviderElevenlabs from '@/components/icons/provider-elevenlabs';
import ProviderGemini from '@/components/icons/provider-gemini';
import ProviderGroq from '@/components/icons/provider-groq';
import ProviderJina from '@/components/icons/provider-jina';
import ProviderMistral from '@/components/icons/provider-mistral';
import ProviderOllama from '@/components/icons/provider-ollama';
import ProviderOpenai from '@/components/icons/provider-openai';
import ProviderOpenrouter from '@/components/icons/provider-openrouter';
import ProviderVoyageai from '@/components/icons/provider-voyageai';
import ProviderXai from '@/components/icons/provider-xai';

type SvgIcon = ComponentType<SVGAttributes<SVGElement>>;

export const PROVIDER_ICONS: Record<string, SvgIcon> = {
    openai: ProviderOpenai,
    anthropic: ProviderAnthropic,
    gemini: ProviderGemini,
    groq: ProviderGroq,
    mistral: ProviderMistral,
    cohere: ProviderCohere,
    deepseek: ProviderDeepseek,
    eleven: ProviderElevenlabs,
    jina: ProviderJina,
    ollama: ProviderOllama,
    openrouter: ProviderOpenrouter,
    voyageai: ProviderVoyageai,
    xai: ProviderXai,
};

export const PROVIDER_LABELS: Record<string, string> = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    gemini: 'Gemini',
    groq: 'Groq',
    mistral: 'Mistral',
    cohere: 'Cohere',
    deepseek: 'DeepSeek',
    eleven: 'ElevenLabs',
    jina: 'Jina',
    ollama: 'Ollama',
    openrouter: 'OpenRouter',
    voyageai: 'Voyage AI',
    xai: 'xAI',
};

export function providerLabel(id: string): string {
    return PROVIDER_LABELS[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
}
