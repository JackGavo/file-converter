import { validateFile } from "./validator";

describe("validateFile", () => {

    it("should accept a valid PNG file", () => {
        const file = new File(["test"], "image.png", {
            type: "image/png"
        });

        expect(validateFile(file)).toBe(true);
    });

    it("should reject an unsupported file type", () => {
        const file = new File(["test"], "document.exe");

        expect(validateFile(file)).toBe(false);
    });

    it("should accept uppercase file extensions", () => {
        const file = new File(["test"], "image.PNG");

        expect(validateFile(file)).toBe(true);
    });

    it("should reject files without an extension", () => {
        const file = new File(["test"], "document");

        expect(validateFile(file)).toBe(false);
    });

});