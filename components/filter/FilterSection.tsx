"use client"
import { Checkboxes } from "../../data/filters"
import FilterCheckbox from "./FilterCheckbox";
import { useFilters } from "../providers/FiltersProvider";

import { CheckboxFilterKey } from "../providers/FiltersProvider";

interface FilterSectionProps {
    title: string;
    type: CheckboxFilterKey;
    checkboxes: Checkboxes[];
}

export default function FilterSection({ title, type, checkboxes }: FilterSectionProps) {
    const { currentFilters, toggleFilter } = useFilters()

    return (
        <section className="flex flex-col gap-[28px]">
            <h3 className="filter-title">{title}</h3>

            <div className="flex flex-col gap-[32px]">
                {checkboxes.map((checkbox) => (
                    <FilterCheckbox
                        key={checkbox.id}
                        name={checkbox.name}
                        count={checkbox.count}
                        checked={currentFilters[type].includes(checkbox.value)}
                        onChange={() => toggleFilter(type, checkbox.value)}
                    />
                ))}
            </div>
        </section>
    )
}