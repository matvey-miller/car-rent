import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CAR_ID } from "../../../lib/tests/helpers/helper";
import ReviewForm from "../ReviewForm";

vi.mock('next-auth/react', () => ({
    useSession: () => ({status: "unauthenticated"})
}))

vi.mock("next/navigation", () => ({
    useRouter: () => ({refresh: vi.fn()})
}))

vi.mock("../../../lib/actions", () => ({
    postReview: vi.fn()
}))

describe("ReviewForm test", () => {
    it("Вывод окна для логина, если user -> unauthentificated", () => {
        render(<ReviewForm carId={CAR_ID}/>)

        expect(screen.getByText("To leave a review, you need to sign in to your account.")).toBeInTheDocument()
    })
})