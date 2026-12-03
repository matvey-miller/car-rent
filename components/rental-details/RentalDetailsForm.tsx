import type { RentalState } from "./RentalDetailsSection";
import { CITIES } from "../../data/locations";

interface RentalDetailsFormProps {
    title: string;
    number: number;
    data: RentalState;
    onChange: (data: RentalState) => void;
}

const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

export default function RentalDetailsForm({ title, number, data, onChange }: RentalDetailsFormProps) {
    return (
        <fieldset className="r-details-form relative z-10">
            <div className="flex items-center gap-[8px] h-[24px] mb-[12px] md:mb-[16px]">
                <img src={`/rental-details/circle${number}.svg`} alt="" className="w-[16px] h-[16px]" />
                <h3 className="text-[16px] font-semibold leading-[150%] tracking-[-0.02em] text-secondary-500">{title}</h3>
            </div>

            <div className="r-details-fields">
                {/* City */}
                <label className="flex-1 min-w-0 cursor-pointer">
                    <span className="block text-s-8 font-bold text-secondary-500 leading-[24px] tracking-[-0.02em]">Locations</span>
                    <div className="relative flex items-center mt-[6px] md:mt-[8px]">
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

                <div className="r-details-divider" aria-hidden="true" />
                
                {/* Date */}
                <label className="flex-1 min-w-0 cursor-pointer">
                    <span className="block text-s-8 font-bold text-secondary-500 leading-[24px] tracking-[-0.02em]">Date</span>
                    <div className="relative flex items-center mt-[6px] md:mt-[8px]">
                        <input 
                            type="date" 
                            value={data.date} 
                            onChange={(e) => onChange({ ...data, date: e.target.value })} 
                            onClick={(e) => e.currentTarget.showPicker()} 
                            className="w-full outline-none text-s-10 font-medium text-secondary-300 bg-transparent cursor-pointer" 
                        />
                    </div>
                </label>

                <div className="r-details-divider" aria-hidden="true" />
                
                {/* Time */}
                <label className="flex-1 min-w-0 cursor-pointer">
                    <span className="block text-s-8 font-bold text-secondary-500 leading-[24px] tracking-[-0.02em]">Time</span>
                    <div className="relative flex items-center mt-[6px] md:mt-[8px]">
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