import { GetAvailableTypesForFile } from "./converter";
import testData from "../../data/conversion.json";

describe("GetAvailableTypesForFile", () => {

    it("should return available formats for a PNG file", () => {
        const fileType = "png";
        const file = new File(["test"], `image.${fileType}`);

        expect(GetAvailableTypesForFile(file))
            .toEqual(testData[fileType].convertsTo);
    });

    it("should return an empty array for unsupported files", () => {
        const file = new File(["test"], "document.exe");

        expect(GetAvailableTypesForFile(file)).toEqual([]);
    });

    it("should handle uppercase file extensions", () => {
        const fileType = "png".toUpperCase();
        const file = new File(["test"], `image.${fileType}`);

        expect(GetAvailableTypesForFile(file)).toContain("jpg");
    });

});