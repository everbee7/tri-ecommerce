import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { AuthShell } from "@/app/login/page";

export const metadata: Metadata = { title: "Create Account", robots: { index: false, follow: false } };
export default function RegisterPage() { return <AuthShell title="Create account" copy="Register for faster checkout, saved addresses, and secure order history."><RegisterForm /></AuthShell>; }

