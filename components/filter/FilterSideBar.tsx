import { typeFilters, capacityFilters } from "../../data/filters"
import FilterSection from "./FilterSection"
import FilterPrice from "./FilterPrice"

export default function FilterSidebar() {
    return (
        <aside className="hidden lg:flex shrink-0 lg:w-[280px] xl:w-[320px] 2xl:w-[360px] min-h-[500px] max-h-[1000px] flex-col gap-[56px] bg-white border-r border-[#F3F5F7] px-[24px] 2xl:px-[32px] py-[32px] mt-[32px] rounded-[10px]">
            <FilterSection title="T Y P E" type="type" checkboxes={typeFilters}/>
            <FilterSection title="C A P A C I T Y" type="capacity" checkboxes={capacityFilters}/>
            <FilterPrice/>
        </aside>
    )
}