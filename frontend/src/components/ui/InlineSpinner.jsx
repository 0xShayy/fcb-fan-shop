import { Loader2 } from "lucide-react";

export default function InlineSpinner() {
    return (
        <span className="flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={18} />
            Подождите...
        </span>
    )
}