import PaymentSection from "./PaymentSection"
import PaymentField from "./PaymentField"
import { User, Phone, Home, Building2} from "lucide-react"

export default function BillingInfoSection() {
    return (
        <PaymentSection title="Billing Info" text="Please enter your billing info" step={1}>
            <div className="grid grid-cols-1 gap-y-[24px] md:grid-cols-2 md:gap-x-[32px]">
                <PaymentField label="Name" name="name" placeholder="Your name" icon={User}/>
                <PaymentField label="Phone Number" name="phone" placeholder="Phone number" type="tel" icon={Phone} />
                <PaymentField label="Address" name="address" placeholder="Address" icon={Home}/>
                <PaymentField label="Town / City" name="city" placeholder="Town or city" icon={Building2}/>
            </div>
        </PaymentSection>
    )
}