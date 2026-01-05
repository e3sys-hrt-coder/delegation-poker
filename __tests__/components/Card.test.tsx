import { render, screen, fireEvent } from "@testing-library/react";
import { Card, CardResult, CardBack } from "@/components/Card";

describe("Card", () => {
  it("renders the level number", () => {
    render(<Card level={3} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("renders the label", () => {
    render(<Card level={3} />);
    expect(screen.getByText("Consult")).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const handleClick = jest.fn();
    render(<Card level={3} onClick={handleClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled when disabled prop is true", () => {
    render(<Card level={3} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("shows details when showDetails is true", () => {
    render(<Card level={3} showDetails />);
    expect(screen.getByText("I will consult and then decide")).toBeInTheDocument();
  });
});

describe("CardResult", () => {
  it("renders the level and participant name", () => {
    render(<CardResult level={5} participantName="Alice" />);
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("Advise")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });
});

describe("CardBack", () => {
  it("renders a question mark", () => {
    render(<CardBack />);
    expect(screen.getByText("?")).toBeInTheDocument();
  });
});
