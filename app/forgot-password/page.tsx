import type { Metadata } from "next";
import { AuthShell } from "@/app/login/page";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";
export const metadata: Metadata = { title: "Forgot Password", robots: { index: false, follow: false } };
export default function ForgotPasswordPage() { return <AuthShell title="Reset password" copy="Enter your account email. Reset instructions expire after one hour."><ForgotPasswordForm /></AuthShell>; }

