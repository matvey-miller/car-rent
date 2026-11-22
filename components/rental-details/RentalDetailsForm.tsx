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
        <fieldset className="r-details-form px-[48px] py-[24px] relative z-10">
            <div className="flex items-center gap-[8px] h-[24px] mb-[12px]">
                <img src={`/rental-details/circle${number}.svg`} alt="" className="w-[16px] h-[16px]" />
                <h3 className="text-[16px] font-semibold leading-[150%] tracking-[-0.02em]">{title}</h3>
            </div>

            <div className="flex gap-[24px]">
                {/* City */}
                <label className="flex-1 min-w-0 cursor-pointer">
                    <span className="block text-s-8 font-semibold text-secondary-500">Locations</span>
                    <select value={data.city} onChange={(e) => onChange({ ...data, city: e.target.value })} className="w-full mt-[8px] outline-none text-s-10 text-secondary-300 bg-transparent cursor-pointer appearance-none">
                        <option value="" disabled>Select your city</option>
                        {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </label>

                <div className="r-details-divider" aria-hidden="true" />
                
                {/* Date */}
                <label className="flex-1 min-w-0 cursor-pointer">
                    <span className="block text-s-8 font-semibold text-secondary-500">Date</span>
                    <input 
                        type="date" 
                        value={data.date} 
                        onChange={(e) => onChange({ ...data, date: e.target.value })} 
                        onClick={(e) => e.currentTarget.showPicker()} 
                        className="w-full mt-[8px] outline-none text-s-10 text-secondary-300 bg-transparent cursor-pointer" 
                    />
                </label>

                <div className="r-details-divider" aria-hidden="true" />
                
                {/* Time */}
                <label className="flex-1 min-w-0 cursor-pointer">
                    <span className="block text-s-8 font-semibold text-secondary-500">Time</span>
                    <select value={data.time} onChange={(e) => onChange({ ...data, time: e.target.value })} className="w-full mt-[8px] outline-none text-s-10 text-secondary-300 bg-transparent cursor-pointer appearance-none">
                        <option value="" disabled>Select your time</option>
                        {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </label>
            </div>
        </fieldset>
    );
}