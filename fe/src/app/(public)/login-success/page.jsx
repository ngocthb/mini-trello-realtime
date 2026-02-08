import { Suspense } from "react";
import LoginSuccessClient from "./LoginSuccessClient";

export default function Page() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <LoginSuccessClient />
        </Suspense>
    );
}
