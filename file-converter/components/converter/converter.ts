import conversion from "../../data/conversion.json";

export function GetAvailableTypesForFile(file: File): string[] {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();

    return conversion[fileExtension as keyof typeof conversion].convertsTo ?? [];
}

export async function ConvertFile(
    file: File,
    targetFormat: string
): Promise<File> {

    const mimeTypes: Record<string, string> = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp"
    };

    const mimeType = mimeTypes[targetFormat.toLowerCase()];

    if (!mimeType) {
        throw new Error("Unsupported conversion format.");
    }

    const image = await createImageBitmap(file);

    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;

    const context = canvas.getContext("2d");

    if (!context) {
        image.close();
        throw new Error("Failed to create canvas context.");
    }

    // Preserve a white background when converting to JPEG
    if (mimeType === "image/jpeg") {
        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(image, 0, 0);
    image.close();

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob || blob.type !== mimeType) {
                reject(new Error("File conversion failed."));
                return;
            }

            resolve(blob);
        }, mimeType, 0.95);
    });

    const fileName = file.name.replace(/\.[^.]+$/, "");

    return new File(
        [blob],
        `${fileName}.${targetFormat}`,
        { type: mimeType }
    );
}