import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@free/components/ui/dialog';
import { getCsrfToken } from '@free/lib/api';
import { Upload } from '@free/lib/icons';
import { cn } from '@free/lib/utils';
import { router } from '@inertiajs/react';
import * as React from 'react';
import { importMethod, importPreview } from '@/routes/ltu/glossary';

interface PreviewData {
    header: string[];
    rows: string[][];
    total_rows: number;
}

export function ImportGlossaryDialog({
    trigger,
}: {
    trigger: React.ReactNode;
}) {
    const [open, setOpen] = React.useState(false);
    const [file, setFile] = React.useState<File | null>(null);
    const [preview, setPreview] = React.useState<PreviewData | null>(null);
    const [loading, setLoading] = React.useState(false);
    const [importing, setImporting] = React.useState(false);
    const [dragOver, setDragOver] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const processFile = async (selectedFile: File) => {
        setFile(selectedFile);
        setLoading(true);

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const response = await fetch(importPreview.url(), {
                method: 'POST',
                body: formData,
                headers: {
                    'X-XSRF-TOKEN': getCsrfToken(),
                    Accept: 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setPreview(data);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            await processFile(selectedFile);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);

        const droppedFile = e.dataTransfer.files?.[0];
        if (
            droppedFile &&
            (droppedFile.name.endsWith('.csv') ||
                droppedFile.name.endsWith('.txt'))
        ) {
            await processFile(droppedFile);
        }
    };

    const handleImport = () => {
        if (!file) {
            return;
        }

        setImporting(true);

        router.post(
            importMethod.url(),
            { file },
            {
                forceFormData: true,
                onSuccess: () => {
                    resetState();
                    setOpen(false);
                },
                onFinish: () => setImporting(false),
            },
        );
    };

    const resetState = () => {
        setFile(null);
        setPreview(null);
        setLoading(false);
        setImporting(false);
        setDragOver(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleOpenChange = (value: boolean) => {
        setOpen(value);
        if (!value) resetState();
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Import Glossary from CSV</DialogTitle>
                    <DialogDescription>
                        Upload a CSV file with columns: term, context,
                        language_code, translation
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4">
                    {!file ? (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={cn(
                                'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors',
                                dragOver
                                    ? 'border-primary bg-primary/5'
                                    : 'border-muted-foreground/25 hover:border-muted-foreground/50',
                            )}
                        >
                            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                                <Upload className="size-8 text-muted-foreground" />
                            </div>
                            <div className="mt-3">
                                <p className="text-sm font-medium">
                                    Drop your CSV file here
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    or click to browse
                                </p>
                            </div>
                        </button>
                    ) : (
                        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2">
                            <Upload className="size-4 shrink-0 text-muted-foreground" />
                            <span className="min-w-0 flex-1 truncate text-sm">
                                {file.name}
                            </span>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={resetState}
                            >
                                Remove
                            </Button>
                        </div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.txt"
                        onChange={handleFileChange}
                        className="hidden"
                    />

                    {loading && (
                        <p className="text-sm text-muted-foreground">
                            Loading preview...
                        </p>
                    )}

                    {preview && (
                        <div className="flex flex-col gap-2">
                            <p className="text-sm font-medium">
                                Preview ({preview.total_rows} rows total)
                            </p>
                            <div className="max-h-60 overflow-auto rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b bg-muted/30">
                                            {preview.header.map((h) => (
                                                <th
                                                    key={h}
                                                    className="px-3 py-2 text-left text-xs font-medium text-muted-foreground"
                                                >
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {preview.rows.map((row, i) => (
                                            <tr key={i}>
                                                {row.map((cell, j) => (
                                                    <td
                                                        key={j}
                                                        className="max-w-37.5 truncate px-3 py-2 text-muted-foreground"
                                                    >
                                                        {cell}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleImport}
                            disabled={!file || importing || loading}
                        >
                            {importing
                                ? 'Importing...'
                                : preview
                                  ? `Import ${preview.total_rows} rows`
                                  : 'Import'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
