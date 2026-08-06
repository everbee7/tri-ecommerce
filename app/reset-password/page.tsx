import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/app/login/page";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";
export const metadata: Metadata = { title: "Choose New Password", robots: { index: false, follow: false } };
export default function ResetPasswordPage() { return <AuthShell title="Choose a new password" copy="Updating your password invalidates existing account sessions."><Suspense><ResetPasswordForm /></Suspense></AuthShell>; }
