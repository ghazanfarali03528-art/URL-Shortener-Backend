import * as React from "react";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Create your account",
  description: "Create a free snip account and start shortening links.",
};

export default function RegisterPage() {
  return (
    <React.Suspense fallback={null}>
      <RegisterForm />
    </React.Suspense>
  );
}
