export async function ConvertToPdf(
    canvas: HTMLCanvasElement,
    fileName: string
): Promise<File> {

    const { jsPDF } = await import("jspdf");

    const pdf = new jsPDF({
        orientation: canvas.width > canvas.height
            ? "landscape"
            : "portrait",
        unit: "px",
        format: [canvas.width, canvas.height],
        hotfixes: ["px_scaling"]
    });

    pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        0,
        0,
        canvas.width,
        canvas.height
    );

    return new File([pdf.output("blob")], `${fileName}.pdf`, {
        type: "application/pdf"
    });
}

export async function PdfToCanvas(
    file: File
): Promise<HTMLCanvasElement> {

    const pdfjs = await import("pdfjs-dist");

    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
    ).toString();

    const loadingTask = pdfjs.getDocument({
        data: await file.arrayBuffer()
    });

    const pdf = await loadingTask.promise;

    try {
        const page = await pdf.getPage(1);

        const viewport = page.getViewport({ scale: 2 });

        const canvas = document.createElement("canvas");

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error("Failed to create canvas context.");
        }

        await page.render({
            canvas,
            canvasContext: context,
            viewport
        }).promise;

        return canvas;

    }
    finally {
        await loadingTask.destroy();
    }
}