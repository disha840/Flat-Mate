import AcceptInvitationPage from "./invitation"
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading invitation...</p>}>
      <AcceptInvitationPage />
    </Suspense>
  );
}