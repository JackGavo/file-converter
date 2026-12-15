import conversion from "../../data/conversion.json";
import { ConvertToPdf, PdfToCanvas } from "./pdf-converter";
import { ConvertToBmp } from "./bmp-converter";

export function GetAvailableTypesForFile(file: File): string[] {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();

    return conversion[fileExtension as keyof typeof conversion]
        ?.convertsTo ?? [];
}

export async function ConvertFile(
    file: File,
    targetFormat: string
): Promise<File> {

    targetFormat = targetFormat.toLowerCase();

    const mimeType =
        conversion[targetFormat as keyof typeof conversion]?.mimeType;

    if (!mimeType || !GetAvailableTypesForFile(file).includes(targetFormat)) {
        throw new Error("Unsupported conversion format.");
    }

    const fileName = file.name.replace(/\.[^.]+$/, "");

    const canvas = file.name.toLowerCase().endsWith(".pdf")
        ? await PdfToCanvas(file)
        : await ImageToCanvas(file);

    if (targetFormat === "pdf") {
        return ConvertToPdf(canvas, fileName);
    }

    if (targetFormat === "bmp") {
        return ConvertToBmp(canvas, fileName);
    }

    if (mimeType === "image/jpeg") {
        const context = canvas.getContext("2d")!;

        context.globalCompositeOperation = "destination-over";
        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.globalCompositeOperation = "source-over";
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob || blob.type !== mimeType) {
                reject(new Error("File conversion failed."));
                return;
            }

            resolve(blob);
        }, mimeType, 0.95);
    });

    return new File([blob], `${fileName}.${targetFormat}`, {
        type: mimeType
    });
}

async function ImageToCanvas(file: File): Promise<HTMLCanvasElement> {
    const image = await createImageBitmap(file);

    const canvas = document.createElement("canvas");

    canvas.width = image.width;
    canvas.height = image.height;

    const context = canvas.getContext("2d");

    if (!context) {
        image.close();
        throw new Error("Failed to create canvas context.");
    }

    context.drawImage(image, 0, 0);
    image.close();

    return canvas;
}