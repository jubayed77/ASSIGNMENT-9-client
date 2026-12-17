
"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/components/layout/theme-provider";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { uploadImageToImgBB, isUploadUnavailable, toErrorMessage } from "@/lib/uploadImage";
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

type Role = "student" | "mentor";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const roleOptions: {
  value: Role;
  label: string;
  description: string;
}[] = [
  {
    value: "student",
    label: "Student",
    description: "Find mentors & apply",
  },
  {
    value: "mentor",
    label: "Mentor",
    description: "Post tuitions & teach",
  },
];

function normalizeSignupRole(value: string | null): Role {
  if (!value) return "student";

  const v = value.toLowerCase();

  if (v === "mentor") return "mentor";
  if (v === "student") return "student";

  return "student";
}

function SignUpForm() {
  const searchParams = useSearchParams();
  const initialRole = normalizeSignupRole(searchParams.get("role"));

  const [role, setRole] = useState<Role>(initialRole);
  const [fullName, setFullName] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size === 0) {
      setSelectedImage(null);
      setImagePreview(null);
      setError("Empty file. Please pick another image.");
      e.target.value = "";
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setSelectedImage(null);
      setImagePreview(null);
      setError("Please upload a JPG, PNG, WEBP or GIF image.");
      e.target.value = "";
      return;
    }

    if (file.size > 32 * 1024 * 1024) {
      setSelectedImage(null);
      setImagePreview(null);
      setError("Image must be smaller than 32 MB.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setError(null);

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };

    reader.onerror = () => {
      setError("Could not preview image.");
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);
    setLoading(true);

    try {
      let uploadedImageUrl: string | undefined;

      if (selectedImage) {
        try {
          uploadedImageUrl = await uploadImageToImgBB(selectedImage);
        } catch (err) {
          if (!isUploadUnavailable(err)) throw err;
          // Hosts down → keep going without a profile photo (it is optional).
          console.warn(
            "[upload-client] continuing without image:",
            toErrorMessage(err, "Image hosting unavailable")
          );
          setError("Image upload is temporarily unavailable — signing up without a profile photo.");
        }
      }

      const { error: signUpError } =
        await authClient.signUp.email({
          name: fullName,
          email,
          password,
          image: uploadedImageUrl,
          role,
        });

      if (signUpError) {
        setError(
          signUpError.message ?? "Sign up failed. Please try again."
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : String(err || "Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setLoading(true);

    try {
      const { error: socialError } =
        await authClient.signIn.social({
          provider: "google",
          requestSignUp: true,
          callbackURL: "/dashboard",
        });

      if (socialError) {
        setError(
          socialError.message ??
            "Google sign up failed. Please try again."
        );
      }
    } catch {
      setError("Google sign up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <Card className="border-none bg-transparent shadow-none ring-0">
          <CardHeader className="space-y-1.5 pb-6">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Create your account
            </CardTitle>

            <CardDescription className="text-muted-foreground">
              Choose your role to get started.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all",
                    role === option.value
                      ? "border-blue-500 bg-blue-500/10 shadow-sm"
                      : "border-border bg-card hover:border-border/80 hover:bg-muted/50"
                  )}
                >
                  <div className="font-semibold text-foreground">
                    {option.label}
                  </div>

                  <div className="mt-1 text-sm text-muted-foreground">
                    {option.description}
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-foreground">
                  Full name
                </Label>

                <Input
                  id="fullName"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 rounded-lg bg-card px-4"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profileImage" className="text-foreground">
                  Profile image
                </Label>

                <div className="flex items-center gap-3">
                  <Input
                    id="profileImage"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="h-11 rounded-lg bg-card px-4"
                  />

                  {imagePreview && (
                    <Image
                      src={imagePreview}
                      alt="Profile preview"
                      width={44}
                      height={44}
                      unoptimized
                      className="h-11 w-11 shrink-0 rounded-full border border-border object-cover"
                    />
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  Select an image from your device. Maximum 32 MB.
                </p>
              </div>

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
                className="h-11 w-full rounded-full bg-amber-400 font-semibold text-black hover:bg-amber-500 disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={handleGoogleSignUp}
              className="h-11 w-full rounded-full border-blue-500 text-blue-500 hover:bg-blue-500/10 hover:text-blue-600 disabled:opacity-60"
            >
              <svg
                className="mr-2 h-4 w-4"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />

                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />

                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />

                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>

              Sign up with Google
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Google sign up creates a Student account by default.
            </p>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-medium text-blue-500 hover:text-blue-600"
              >
                Sign In
              </Link>
            </p>
          </CardContent>
        </Card>

        <div className="fixed bottom-4 right-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="rounded-full border-border bg-card px-4 py-2 text-sm shadow-sm hover:bg-muted"
          >
            <Sun className="mr-1.5 h-4 w-4" />
            <span className="text-muted-foreground">Light</span>

            <span className="mx-1 text-muted-foreground">/</span>

            <Moon className="mr-1.5 h-4 w-4" />
            <span className="text-muted-foreground">Dark</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
          <div className="text-sm text-muted-foreground">
            Loading...
          </div>
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}

export default SignUpPage;
