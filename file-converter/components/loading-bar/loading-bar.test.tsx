import { render, screen } from "@testing-library/react";
import { LoadingBar } from "./loading-bar";

describe("LoadingBar", () => {

    it("should render the loading bar", () => {
        render(<LoadingBar progress={0} />);

        expect(screen.getByRole("progressbar"))
            .toBeInTheDocument();
    });

    it.each([0, 25, 50, 80, 100])(
        "should display %i percent progress",
        (progress) => {
            render(<LoadingBar progress={progress} />);

            expect(screen.getByRole("progressbar"))
                .toHaveAttribute("aria-valuenow", `${progress}`);
        }
    );

    it("should update when progress changes", () => {
        const { rerender } = render(<LoadingBar progress={0} />);

        rerender(<LoadingBar progress={80} />);

        expect(screen.getByRole("progressbar"))
            .toHaveAttribute("aria-valuenow", "80");
    });

    it("should display the correct progress width", () => {
        render(<LoadingBar progress={80} />);

        expect(screen.getByRole("progressbar").firstElementChild)
            .toHaveStyle({ width: "80%" });
    });

});