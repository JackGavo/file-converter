import { PromptClientDownload } from "./downloader";

describe("PromptClientDownload", () => {

    it("should trigger a download for the provided file", () => {
        const file = new File(["test"], "image.png");
        const mockUrl = "blob:test-url";

        URL.createObjectURL = jest.fn().mockReturnValue(mockUrl);
        URL.revokeObjectURL = jest.fn();

        const clickSpy = jest
            .spyOn(HTMLAnchorElement.prototype, "click")
            .mockImplementation(() => {});

        PromptClientDownload({ file });

        expect(URL.createObjectURL).toHaveBeenCalledWith(file);
        expect(clickSpy).toHaveBeenCalledTimes(1);
        expect(URL.revokeObjectURL).toHaveBeenCalledWith(mockUrl);

        clickSpy.mockRestore();
    });

});