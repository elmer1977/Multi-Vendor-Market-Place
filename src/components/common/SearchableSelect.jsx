import React, { useEffect, useMemo, useState } from "react";

const SearchableSelect = ({
    id,
    label,
    options,
    value,
    onChange,
    placeholder,
    required = false,
}) => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const selectedOption = options.find((option) => option.value === value);
    const filteredOptions = useMemo(() => {
        const search = query.trim().toLowerCase();
        return search
            ? options.filter((option) => option.label.toLowerCase().includes(search))
            : options;
    }, [options, query]);

    useEffect(() => {
        setQuery(selectedOption?.label || "");
    }, [selectedOption?.label]);

    const selectOption = (option) => {
        onChange(option.value);
        setQuery(option.label);
        setIsOpen(false);
    };

    const handleKeyDown = (event) => {
        if (event.key === "Escape") {
            setIsOpen(false);
            setQuery(selectedOption?.label || "");
        } else if (event.key === "ArrowDown" && filteredOptions.length) {
            event.preventDefault();
            setIsOpen(true);
            setActiveIndex((index) => (index + 1) % filteredOptions.length);
        } else if (event.key === "ArrowUp" && filteredOptions.length) {
            event.preventDefault();
            setIsOpen(true);
            setActiveIndex((index) =>
                (index - 1 + filteredOptions.length) % filteredOptions.length
            );
        } else if (event.key === "Enter" && isOpen && filteredOptions[activeIndex]) {
            event.preventDefault();
            selectOption(filteredOptions[activeIndex]);
        }
    };

    return (
        <div className="w-full">
            <label htmlFor={id} className="block pb-2">{label}</label>
            <div className="relative">
                <input
                    id={id}
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-options`}
                    aria-activedescendant={
                        isOpen && filteredOptions[activeIndex]
                            ? `${id}-option-${filteredOptions[activeIndex].value}`
                            : undefined
                    }
                    autoComplete="off"
                    required={required}
                    value={query}
                    placeholder={placeholder}
                    className="h-[44px] w-full rounded-[5px] border px-3"
                    onFocus={() => {
                        setQuery("");
                        setActiveIndex(0);
                        setIsOpen(true);
                    }}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setActiveIndex(0);
                        setIsOpen(true);
                        if (selectedOption) {
                            onChange("");
                        }
                    }}
                    onKeyDown={handleKeyDown}
                    onBlur={() => {
                        setIsOpen(false);
                        setQuery(selectedOption?.label || "");
                    }}
                />
                {isOpen && (
                    <ul
                        id={`${id}-options`}
                        role="listbox"
                        className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded border bg-white py-1 shadow-lg"
                    >
                        {filteredOptions.length ? (
                            filteredOptions.map((option, index) => (
                                <li
                                    id={`${id}-option-${option.value}`}
                                    key={option.value}
                                    role="option"
                                    aria-selected={option.value === value}
                                    className={`cursor-pointer px-3 py-2 ${index === activeIndex ? "bg-gray-100" : "hover:bg-gray-100"}`}
                                    onPointerDown={(event) => event.preventDefault()}
                                    onClick={() => selectOption(option)}
                                >
                                    {option.label}
                                </li>
                            ))
                        ) : (
                            <li className="px-3 py-2 text-sm text-gray-500">No matches found</li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default SearchableSelect;
