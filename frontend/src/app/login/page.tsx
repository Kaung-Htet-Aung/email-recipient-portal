"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Layers } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { appForPath, defaultHome, hasAppAccess } from "@/lib/apps";
import { loginSchema, type LoginInput } from "@/validations";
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

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const hydrate = useAuthStore((s) => s.hydrate);
  const hydrated = useAuthStore((s) => s.hydrated);
  const user = useAuthStore((s) => s.user);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrated, hydrate]);

  useEffect(() => {
    if (!hydrated || !user) return;
    const nextParam = new URLSearchParams(window.location.search).get("next");
    const nextApp = nextParam ? appForPath(nextParam) : null;
    if (
      nextParam &&
      nextParam.startsWith("/") &&
      !nextParam.startsWith("//") &&
      (!nextApp || hasAppAccess(user.apps, nextApp))
    ) {
      router.replace(nextParam);
      return;
    }
    router.replace(defaultHome(user.apps, user.defaultApp));
  }, [hydrated, user, router]);

  async function onSubmit(values: LoginInput) {
    setSubmitting(true);
    setError(null);
    try {
      const loggedIn = await login(values.email, values.password);
      const nextParam = new URLSearchParams(window.location.search).get("next");
      const nextApp = nextParam ? appForPath(nextParam) : null;
      const redirectTo =
        nextParam &&
        nextParam.startsWith("/") &&
        !nextParam.startsWith("//") &&
        (!nextApp || hasAppAccess(loggedIn.apps, nextApp))
          ? nextParam
          : defaultHome(loggedIn.apps, loggedIn.defaultApp);
      router.replace(redirectTo);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#006838] p-4">
      <Image
        src="/images/background.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-100"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#003b21]/70 via-[#006838]/35 to-[#004d2a]/60"
        aria-hidden="true"
      />
      <Card className="relative z-10 w-full max-w-sm shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#006838]/10">
            <Layers className="h-5 w-5 text-[#006838]" />
          </div>
          <CardTitle className="text-xl">Workflow</CardTitle>
          <CardDescription>
            Sign in to access your assigned applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                autoComplete="username"
                className="focus-visible:ring-[#006838]"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                className="focus-visible:ring-[#006838]"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            {error && (
              <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full hover:bg-[#004d2a] focus-visible:ring-[#006838]"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
