"use client";

export function LoadingBar({ progress }: { progress: number }) {
    return (
        <div
            role="progressbar"
            aria-label="File conversion progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700"
        >
            <div
                className="bg-black dark:bg-white h-4 rounded-full
                    transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}