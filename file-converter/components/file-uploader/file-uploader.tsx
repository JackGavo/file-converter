"use client";

import {useState} from "react";

import data from "../../data/page.json";
import { validateFile } from "../validator/validator";
import { LoadingBar } from "../loading-bar/loading-bar";
import { PromptClientDownload } from "../downloader/downloader";
import { ConvertFile, GetAvailableTypesForFile } from "../converter/converter";

export default function FileUploader() {

    const [file, setFile] = useState<File | null>(null);
    const [fileTargetFormat, setFileTargetFormat] = useState<string | null>(null);
    const [fileConverted, setFileConverted] = useState<File | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    
    const handleFile = (fileBeingUploaded: File | undefined) => {
        setErrorMessage(null);

        if (fileBeingUploaded) {
            setFile(fileBeingUploaded);
        }
        else
        {
            setErrorMessage("No file selected.");
        }
        
        if (fileBeingUploaded && !validateFile(fileBeingUploaded)) {
            setErrorMessage("Invalid file type or size.");
        };

        //Add logic to choose what file to convert to
        setIsConverting(true);
        setUploadProgress(0);

        setIsConverting(false);
        setUploadProgress(0);

    }
    
    const handleConvert = async () => {
        if (!file) return;

        if (!fileTargetFormat) {
            setErrorMessage("Please select a file format.");
            return;
        }

        setErrorMessage(null);
        setUploadProgress(0);
        setIsConverting(true);

        const progressInterval = setInterval(() => {
            setUploadProgress((previous) =>
                Math.min(previous + 5, 80)
            );
        }, 100);

        let timeout: ReturnType<typeof setTimeout> | undefined;

        try {
            const convertedFile = await Promise.race([
                ConvertFile(file, fileTargetFormat),

                new Promise<never>((_, reject) => {
                    timeout = setTimeout(() => {
                        reject(new Error("Conversion timed out."));
                    }, 15000);
                })
            ]);

            clearInterval(progressInterval);
            clearTimeout(timeout);

            setUploadProgress(100);

            // Allow the loading bar animation to finish
            await new Promise(resolve => setTimeout(resolve, 300));

            PromptClientDownload({ file: convertedFile });

            setFile(null);
            setFileTargetFormat(null);
            setFileConverted(null);

        } catch (error) {
            console.error("Conversion failed:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Conversion failed."
            );

        } finally {
            clearInterval(progressInterval);
            clearTimeout(timeout);

            setIsConverting(false);
            setUploadProgress(0);
        }
    };

    // Dropdown for choosing what file format to convert to
    if (file && !isConverting) {
        const availableFormats = GetAvailableTypesForFile(file);

        return (
            <div className="flex w-full flex-col gap-4">

                {errorMessage && (
                    <p className="text-center text-red-500">
                        {errorMessage}
                    </p>
                )}

                <p className="text-center font-semibold">
                    Convert {file.name} to:
                </p>

                <select
                    value={fileTargetFormat ?? ""}
                    onChange={(e) => {
                        setFileTargetFormat(e.target.value);
                        setErrorMessage(null);
                    }}
                    className="w-full rounded-md border p-4"
                >
                    <option value="" disabled>
                        Select a file format
                    </option>

                    {availableFormats.map((format) => (
                        <option key={format} value={format}>
                            {format.toUpperCase()}
                        </option>
                    ))}
                </select>

                <button
                    onClick={handleConvert}
                    className="w-full cursor-pointer rounded-md
                        bg-black p-4 text-white
                        dark:bg-white dark:text-black"
                >
                    Convert
                </button>

                <button
                    onClick={() => {
                        setFile(null);
                        setFileTargetFormat(null);
                        setErrorMessage(null);
                    }}
                    className="cursor-pointer text-sm text-zinc-500"
                >
                    Choose another file
                </button>

            </div>
        );
    }

    // Conversion Progress Bar
    if (file && !fileConverted && isConverting && fileTargetFormat) {
        return <LoadingBar progress={uploadProgress} /> //make this asynchronous, and timeout if conversion fails
    }

    // Conversion Complete, Download File
    if (file && fileConverted && isConverting && fileTargetFormat) {
        PromptClientDownload({ file: fileConverted });
        setFile(null);
        setIsConverting(false);
        setFileTargetFormat(null);
        setFileConverted(null);
    }

    return (
        <div className="flex w-full flex-col gap-2">
            {errorMessage && (
                <div className="flex items-center justify-center">
                    <p className="text-red-500">{errorMessage}</p>
                </div>
            )}

            <label
                htmlFor="file-input"
                className={`flex h-65 w-full cursor-pointer items-center justify-center 
                    rounded-md border border-solid border-black/[.08] px-5 
                    transition-colors hover:border-transparent hover:bg-black/[.04] 
                    dark:border-white/[.145] dark:hover:bg-[#1a1a1a]
                    ${isDragging ? "bg-black/[.04] dark:bg-[#1a1a1a]" : ""}
                `}
                
                onDragOver={
                    (e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }
                }
                onDragLeave={() => {
                    setIsDragging(false)
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFile(e.dataTransfer.files[0]);
                }}

                onClick={() => setErrorMessage(null)}
            >
                <input 
                    id="file-input"
                    type="file"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                />
                {data.uploadButtonText}
            </label>
        </div>
    );

}