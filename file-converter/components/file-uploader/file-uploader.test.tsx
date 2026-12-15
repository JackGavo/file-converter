import { render, screen, fireEvent } from "@testing-library/react";
import FileUploader from "./file-uploader";
import data from "../../data/page.json";

describe("FileUploader", () => {

    const uploadFile = (file: File) => {
        const input = screen.getByLabelText(data.uploadButtonText);

        fireEvent.change(input, {
            target: { files: [file] }
        });
    };

    it("should display the upload button", () => {
        render(<FileUploader />);

        expect(
            screen.getByText(data.uploadButtonText)
        ).toBeInTheDocument();
    });

    it("should display the dropdown after uploading a valid file", () => {
        render(<FileUploader />);

        const file = new File(["test"], "image.png");

        uploadFile(file);

        expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("should display an error when uploading an invalid file", () => {
        render(<FileUploader />);

        const file = new File(["test"], "document.exe");

        uploadFile(file);

        expect(
            screen.getByText("Invalid file type or size.")
        ).toBeInTheDocument();
    });

    it("should display an error when no target format is selected", () => {
        render(<FileUploader />);

        uploadFile(new File(["test"], "image.png"));

        fireEvent.click(screen.getByRole("button", {
            name: "Convert"
        }));

        expect(
            screen.getByText("Please select a file format.")
        ).toBeInTheDocument();
    });

    it("should allow the user to select a target format", () => {
        render(<FileUploader />);

        uploadFile(new File(["test"], "image.png"));

        const dropdown = screen.getByRole("combobox");

        fireEvent.change(dropdown, {
            target: { value: "jpg" }
        });

        expect(dropdown).toHaveValue("jpg");
    });

    it("should allow the user to choose another file", () => {
        render(<FileUploader />);

        uploadFile(new File(["test"], "image.png"));

        fireEvent.click(screen.getByRole("button", {
            name: "Choose another file"
        }));

        expect(
            screen.getByText(data.uploadButtonText)
        ).toBeInTheDocument();
    });

    it("should accept a file through drag and drop", () => {
        render(<FileUploader />);

        const file = new File(["test"], "image.png");

        fireEvent.drop(screen.getByText(data.uploadButtonText), {
            dataTransfer: {
                files: [file]
            }
        });

        expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

});