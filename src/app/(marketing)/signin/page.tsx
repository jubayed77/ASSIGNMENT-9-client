"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/components/layout/theme-provider";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sun, Moon } from "lucide-react";

const SignInForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, setTheme } = useTheme();

  // Where to go after login (set by proxy.ts). Only internal paths allowed.
  const callbackUrl = searchParams.get("callbackUrl");
  const redirectTo =
    callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/dashboard";

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message ?? "Sign in failed. Please try again.");
        return;
      }

      // Go to the page the user originally wanted (default: dashboard).
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    const { error: socialError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectTo,
    });
    if (socialError) {
      setLoading(false);
      setError(socialError.message ?? "Google sign in failed. Please try again.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <Card className="border-none bg-transparent shadow-none ring-0">
          <CardHeader className="space-y-1.5 pb-6">
            <CardTitle className="text-3xl font-bold tracking-tight">
              Welcome back
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Sign in to access your dashboard.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-lg bg-card px-4"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-lg bg-card px-4"
                  minLength={6}
                  required
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-full bg-amber-400 font-semibold text-black shadow-[0_0_24px_rgba(251,191,36,0.35)] hover:bg-amber-500 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* Google Sign In */}
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="h-11 w-full rounded-full border-blue-500 font-semibold text-blue-500 hover:bg-blue-500/10 hover:text-blue-600 disabled:opacity-60"
            >
              Continue with Google
            </Button>

            {/* Sign Up Link */}
            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-blue-500 hover:text-blue-600"
              >
                Sign Up
              </Link>
            </p>
          </CardContent>
        </Card>

        {/* Theme Toggle */}
        <div className="fixed bottom-4 right-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="rounded-full border-border bg-card px-4 py-2 text-sm shadow-sm hover:bg-muted"
          >
            {theme === "dark" ? (
              <Sun className="mr-1.5 h-4 w-4" />
            ) : (
              <Moon className="mr-1.5 h-4 w-4" />
            )}
            <span className="text-muted-foreground">Light / Dark</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
