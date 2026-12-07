import { describe, it, expect, vi } from 'vitest'
import { getRental } from '../api'
import { requireAuth } from '../requires'
import { prisma } from '../prisma' // Именованный импорт в фигурных скобках

vi.mock('../requires', () => ({
    requireAuth: vi.fn()
}))

vi.mock('../prisma', () => ({
    // Подменяем именно экспортируемую константу prisma, а не default
    prisma: {
        rental: {
            findUnique: vi.fn()
        }
    }
}))

describe('getRental', () => {
    it('должен возвращать данные аренды, пользователь = владелец', async () => {
        vi.mocked(requireAuth).mockResolvedValue({ userId: 'user-1' } as any)

        const mockDate = new Date('2026-12-04T12:00:00Z')
        vi.mocked(prisma.rental.findUnique).mockResolvedValue({
            id: 'rental-1',
            userId: 'user-1',
            createdAt: mockDate,
        } as any)


        const result = await getRental('rental-1')
        expect(result.id).toBe('rental-1')
        expect(result.createdAt).toBe(mockDate.toISOString())
    })
    it('должен выбрасывать ошибку, если пользователь - чужак', async () => {
        // 1. Авторизация возвращает хакера
        vi.mocked(requireAuth).mockResolvedValue({ userId: 'HACKER' } as any)

        // 2. База возвращает только то, что нужно для проверки if
        vi.mocked(prisma.rental.findUnique).mockResolvedValue({
            userId: 'user-1'
        } as any)

        // 3. Перехватываем асинхронную ошибку
        await expect(getRental('rental-1')).rejects.toThrow("Access denied")
    })
})