import { Button } from '@free/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@free/components/ui/dialog';
import { Spinner } from '@free/components/ui/spinner';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { scan } from '@/routes/ltu/hardcoded';

interface HardcodedScanModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function HardcodedScanModal({
    open,
    onOpenChange,
}: HardcodedScanModalProps) {
    const [scanning, setScanning] = useState(false);

    const handleScan = () => {
        setScanning(true);
        router.post(
            scan.url(),
            {},
            {
                onFinish: () => {
                    setScanning(false);
                    onOpenChange(false);
                },
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={(v) => !scanning && onOpenChange(v)}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Scan for Hardcoded Strings</DialogTitle>
                    <DialogDescription className="sr-only">
                        Scan your project files for hardcoded text.
                    </DialogDescription>
                </DialogHeader>

                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    This will scan your project files for hardcoded text that
                    should use translation functions. New strings will be added
                    as pending.
                </p>

                <div className="grid grid-cols-5 gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        className="col-span-2"
                        onClick={() => onOpenChange(false)}
                        disabled={scanning}
                    >
                        Cancel
                    </Button>
                    <Button
                        className="col-span-3"
                        disabled={scanning}
                        onClick={handleScan}
                    >
                        {scanning && <Spinner />}
                        {scanning ? 'Scanning...' : 'Start Scan'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
