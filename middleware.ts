import { withAuth } from "next-auth/middleware";

export default withAuth;


export const config = {
    matcher : [
        "/profile/:path*",
        "/favorites/:path*",
        "/recent/:path*",
        "/payment/:path*",
        "/my-rentals/:path*"
    ]
}