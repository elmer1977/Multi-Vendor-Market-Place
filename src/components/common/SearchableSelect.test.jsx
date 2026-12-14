import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SearchableSelect from "./SearchableSelect";

const options = [
    { value: "CA", label: "Canada" },
    { value: "PH", label: "Philippines" },
    { value: "US", label: "United States" },
];

test("filters options by typed text and selects the matching value", () => {
    const onChange = jest.fn();
    render(
        <SearchableSelect
            id="country"
            label="Country"
            options={options}
            value=""
            onChange={onChange}
            placeholder="Search countries"
        />
    );

    const input = screen.getByRole("combobox", { name: "Country" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "phil" } });

    expect(screen.getByRole("option", { name: "Philippines" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Canada" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: "Philippines" }));
    expect(onChange).toHaveBeenCalledWith("PH");
    expect(input).toHaveValue("Philippines");
});

test("shows an empty state when no options match", () => {
    render(
        <SearchableSelect
            id="country"
            label="Country"
            options={options}
            value=""
            onChange={jest.fn()}
            placeholder="Search countries"
        />
    );

    fireEvent.focus(screen.getByRole("combobox", { name: "Country" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Country" }), {
        target: { value: "not a country" },
    });

    expect(screen.getByText("No matches found")).toBeInTheDocument();
});
