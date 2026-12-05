import { Suspense } from "react";
import Call from "./Call";
export default function Page() {
	return (
		<Suspense fallback={<p>Loading call…</p>}>
			<Call />
		</Suspense>
	);
}
