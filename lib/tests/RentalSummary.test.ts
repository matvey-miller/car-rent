import {describe, it, expect} from 'vitest'
import { calculateDays } from '../../components/payment/RentalSummary'

describe("calculating", () => {
    it("должен вычислять количество дней при корректных и полных входных данных", () => {
        const pickUpDate = '2026-12-10'
        const pickUpTime = '10:00'
        
        const dropOffDate = '2026-12-13'
        const dropOffTime = '10:00'
        
        const result = calculateDays(pickUpDate, pickUpTime, dropOffDate, dropOffTime)
        expect(result).toBe(3)
    })
    it("должен вычислять количество дней при корректных и неполных входных данных", () => {
        const pickUpDate = '2026-12-10'
        const pickUpTime = ''
        
        const dropOffDate = '2026-12-13'
        const dropOffTime = ''
        
        const result = calculateDays(pickUpDate, pickUpTime, dropOffDate, dropOffTime)
        expect(result).toBe(3)
    })
    it("должен вычислять количество дней при некорректных входных данных", () => {
        const pickUpDate = 'фисвыфыф'
        const pickUpTime = 'asdasdad'
        
        const dropOffDate = 'asddsadasdas'
        const dropOffTime = 'sssssssssss'
        
        const result = calculateDays(pickUpDate, pickUpTime, dropOffDate, dropOffTime)
        expect(result).toBe(1)
    })
    it("должен давать 1 если начало аренды позже ее конца", () => {
        const pickUpDate = '2012-12-12'
        const pickUpTime = '00:00'
        
        const dropOffDate = '2000-01-01'
        const dropOffTime = '00:00'
        
        const result = calculateDays(pickUpDate, pickUpTime, dropOffDate, dropOffTime)
        expect(result).toBe(1)
    })
})