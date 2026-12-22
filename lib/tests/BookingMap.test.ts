import { describe, it, expect } from 'vitest'
import { getBounds } from '../../components/booking/BookingMap'

describe('getBounds', () => {
    it('должен возвращать массив из минимальной и максимальной точек', () => {
        const pickUp: [number, number] = [10, 50]
        const dropOff: [number, number] = [30, 20]
        
        const result = getBounds(pickUp, dropOff)
        expect(result).toEqual([[10,20],[30,50]])
    })
    it('должен проверять работу отрицательных координат', () => {
        const pickUp: [number, number] = [-74, -40]
        const dropOff: [number, number] = [-118, -20]

        const result = getBounds(pickUp, dropOff)
        expect(result).toEqual([[-118, -40],[-74,-20]])
    })
})
