export type HardcodedString = {
    id: number;
    file_path: string;
    line_number: number;
    end_line_number: number | null;
    text: string;
    text_hash: string;
    element_type: string;
    scanner_type: string;
    status: 'pending' | 'converted' | 'ignored' | 'resolved';
    converted_key_id: number | null;
    line_content: string | null;
    parameters: Array<{ expr: string; name: string }> | null;
    original_fragment: string | null;
    created_at: string;
    updated_at: string;
};

export type DiffPreview = {
    before: { line: number; content: string }[];
    after: { line: number; content: string }[];
    changed_line: number;
    changed_end_line: number | null;
};

export type ScanStats = {
    total: number;
    pending: number;
    converted: number;
    ignored: number;
};

export type KeySuggestion = {
    group: string;
    key: string;
};
