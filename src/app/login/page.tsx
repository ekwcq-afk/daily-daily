import type { Metadata } from "next";
import { Suspense } from "react";
import { Page, SetupNotice } from "@/components/Page";
import { accountsEnabled } from "@/lib/supabase/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return <Page>{accountsEnabled ? <Suspense><LoginForm /></Suspense> : <SetupNotice />}</Page>;
}
