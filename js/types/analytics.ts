export interface CoverageItem {
    language_id: number;
    language_name: string;
    code: string;
    is_source: boolean;
    total: number;
    translated: number;
    percentage: number;
}

export interface VelocityData {
    labels: string[];
    datasets: {
        label: string;
        data: number[];
        language_id: number;
    }[];
}

export interface LeaderboardEntry {
    name: string;
    count: number;
    last_active: string | null;
}

export interface QualityScore {
    language_id: number;
    language_name: string;
    score: number;
    color: 'green' | 'yellow' | 'red';
    factors: Record<string, number>;
}

export interface ActivityFeedItem {
    type: 'translation' | 'import' | 'export';
    action: string;
    description: string;
    user: string;
    timestamp: string;
}

export interface FilterLanguage {
    id: number;
    code: string;
    name: string;
    is_source: boolean;
}

export interface DashboardData {
    coverage: CoverageItem[];
    overall_coverage: number;
    untranslated_counts: Record<number, number>;
    stale_counts: Record<number, number>;
    velocity: VelocityData;
    velocity_summary: {
        this_month: number;
        last_month: number;
        change_percentage: number;
    };
    leaderboard: LeaderboardEntry[];
    quality_scores: QualityScore[];
    trend_indicators: {
        language_id: number;
        direction: string;
        change: number;
    }[];
    activity_feed: ActivityFeedItem[];
}

export interface Summary {
    total_keys: number;
    total_languages: number;
    overall_coverage: number;
    total_stale: number;
    total_untranslated: number;
}

export interface Filters {
    language_id?: string;
    date_from?: string;
    date_to?: string;
}

export interface AnalyticsPageProps {
    data?: DashboardData;
    filters: Filters;
    summary?: Summary;
    languages: FilterLanguage[];
    [key: string]: unknown;
}

export type MetricTab = 'coverage' | 'quality' | 'velocity';

export const CHART_COLORS = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4',
    '#84cc16',
];

export const TAB_CONFIG: {
    id: MetricTab;
    label: string;
    colorClassName: string;
}[] = [
    { id: 'coverage', label: 'Coverage', colorClassName: 'text-blue-500/50' },
    { id: 'quality', label: 'Quality', colorClassName: 'text-violet-600/50' },
    { id: 'velocity', label: 'Velocity', colorClassName: 'text-teal-400/50' },
];

export const DATE_PRESETS = [
    { label: 'All time', value: '' },
    { label: 'Last 7 days', value: '7' },
    { label: 'Last 30 days', value: '30' },
    { label: 'Last 90 days', value: '90' },
];
