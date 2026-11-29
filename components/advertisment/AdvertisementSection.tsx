import Advertisement from "./Advertisement"

export default function AdvertisementSection() {
    return (
        <div className="w-full grid grid-cols-1 gap-[24px] lg:grid-cols-2 2xl:gap-[32px]">
            <Advertisement number={1}/>
            <Advertisement number={2}/>
        </div>
    )
}