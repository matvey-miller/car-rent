import type { RentalState } from "./RentalDetailsSection";
import { CITIES } from "../../data/locations";
import { MapPin, Calendar, Clock } from "lucide-react";

interface RentalDetailsFormProps {
    title: string;
    number: number;
    data: RentalState;
    onChange: (data: RentalState) => void;
    className?: string;
}

const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

const fieldBoxClass =
    "min-w-0 cursor-pointer bg-[#F6F7F9] rounded-[10px] px-[12px] py-[10px] md:bg-transparent md:rounded-none md:p-0 md:flex-1";

function formatDate(dateStr: string): string {
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts;
    return `${day}.${month}.${year}`;
}

export default function RentalDetailsForm({ title, number, data, onChange, className = "" }: RentalDetailsFormProps) {
    return (
        <fieldset className={`r-details-form relative z-10 ${className} max-w-[840px]`}>
            <div className="flex items-center gap-[8px] h-[24px] mb-[12px] md:mb-[16px]">
                <img src={`/rental-details/circle${number}.svg`} alt="" className="w-[16px] h-[16px]" />
                <h3 className="text-[16px] font-semibold leading-[150%] tracking-[-0.02em] text-secondary-500">
                    {title}
                </h3>
            </div>

            <div className="grid grid-cols-2 gap-[10px] md:flex md:items-center md:gap-[20px]">
                <label className={`col-span-2 ${fieldBoxClass}`}>
                    <span className="flex items-center gap-[6px] text-s-8 font-bold text-secondary-500 leading-[24px] tracking-[-0.02em]">
                        <MapPin className="w-[14px] h-[14px] md:w-[16px] md:h-[16px] text-primary-500 shrink-0" aria-hidden="true" />
                        City
                    </span>
                    <div className="relative flex items-center mt-[4px] md:mt-[8px]">
                        <select
                            value={data.city}
                            onChange={(e) => onChange({ ...data, city: e.target.value })}
                            className="w-full pr-[18px] outline-none text-s-10 font-medium text-secondary-300 bg-transparent cursor-pointer appearance-none truncate"
                        >
                            <option value="" disabled>Select your city</option>
                            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <img
                            src="/rental-details/arrow-down.svg"
                            alt=""
                            aria-hidden="true"
                            className="w-[14px] h-[14px] absolute right-0 pointer-events-none"
                        />
                    </div>
                </label>

                <div className="hidden md:block r-details-divider" aria-hidden="true" />

                <label className={fieldBoxClass}>
                    <span className="flex items-center gap-[6px] text-s-8 font-bold text-secondary-500 leading-[24px] tracking-[-0.02em]">
                        <Calendar className="w-[14px] h-[14px] md:w-[16px] md:h-[16px] text-primary-500 shrink-0" aria-hidden="true" />
                        Date
                    </span>
                    <div className="relative flex items-center mt-[4px] md:mt-[8px]">
                        <span className="w-full pr-[18px] text-s-10 font-medium text-secondary-300 truncate">
                            {data.date ? formatDate(data.date) : "Select your date"}
                        </span>
                        <img
                            src="/rental-details/arrow-down.svg"
                            alt=""
                            aria-hidden="true"
                            className="w-[14px] h-[14px] absolute right-0 pointer-events-none"
                        />
                        <input
                            type="date"
                            value={data.date}
                            onChange={(e) => onChange({ ...data, date: e.target.value })}
                            onClick={(e) => {
                                try {
                                    e.currentTarget.showPicker?.();
                                } catch {}
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                    </div>
                </label>

                <div className="hidden md:block r-details-divider" aria-hidden="true" />

                <label className={fieldBoxClass}>
                    <span className="flex items-center gap-[6px] text-s-8 font-bold text-secondary-500 leading-[24px] tracking-[-0.02em]">
                        <Clock className="w-[14px] h-[14px] md:w-[16px] md:h-[16px] text-primary-500 shrink-0" aria-hidden="true" />
                        Time
                    </span>
                    <div className="relative flex items-center mt-[4px] md:mt-[8px]">
                        <select
                            value={data.time}
                            onChange={(e) => onChange({ ...data, time: e.target.value })}
                            className="w-full pr-[18px] outline-none text-s-10 font-medium text-secondary-300 bg-transparent cursor-pointer appearance-none truncate"
                        >
                            <option value="" disabled>Select your time</option>
                            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <img
                            src="/rental-details/arrow-down.svg"
                            alt=""
                            aria-hidden="true"
                            className="w-[14px] h-[14px] absolute right-0 pointer-events-none"
                        />
                    </div>
                </label>
            </div>
        </fieldset>
    );
}