export function ConvertToBmp(
    canvas: HTMLCanvasElement,
    fileName: string
): File {

    const width = canvas.width;
    const height = canvas.height;

    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("Failed to create canvas context.");
    }

    const pixels = context.getImageData(0, 0, width, height).data;

    const rowSize = Math.ceil((width * 3) / 4) * 4;
    const imageSize = rowSize * height;
    const fileSize = 54 + imageSize;

    const buffer = new ArrayBuffer(fileSize);
    const view = new DataView(buffer);

    // BMP file header
    view.setUint16(0, 0x4D42, true);
    view.setUint32(2, fileSize, true);
    view.setUint32(10, 54, true);

    // DIB header
    view.setUint32(14, 40, true);
    view.setInt32(18, width, true);
    view.setInt32(22, height, true);
    view.setUint16(26, 1, true);
    view.setUint16(28, 24, true);
    view.setUint32(34, imageSize, true);

    // Pixel data
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {

            const source = ((height - 1 - y) * width + x) * 4;
            const target = 54 + y * rowSize + x * 3;

            const alpha = pixels[source + 3] / 255;

            // BMP uses BGR ordering.
            // Transparent pixels are blended onto white.
            view.setUint8(target,
                Math.round(pixels[source + 2] * alpha + 255 * (1 - alpha)));

            view.setUint8(target + 1,
                Math.round(pixels[source + 1] * alpha + 255 * (1 - alpha)));

            view.setUint8(target + 2,
                Math.round(pixels[source] * alpha + 255 * (1 - alpha)));
        }
    }

    return new File([buffer], `${fileName}.bmp`, {
        type: "image/bmp"
    });
}