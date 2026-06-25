export interface BatchStatusData {
    status: string;
    progress: number;
    total: number;
    translated: number;
    failed: number;
    failures: { key_id: number; error: string }[];
    error: string | null;
}
