"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "join-form-data";
const formSchema = z
  .object({
    firstName: z.string().min(1, "First name is required."),
    lastName: z.string().min(1, "Last name is required."),
    username: z.string().min(1, "Username is required."),
    email: z.string().email("Please enter a valid email."),
    phone: z.string().min(1, "Phone number is required."),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .max(100),
    confirmPassword: z.string().min(6, "Please confirm your password."),
    dateOfBirth: z.string().min(1, "Date of birth is required."),
    profileImage: z
      .any()
      .refine((files) => files && (files as FileList).length > 0, {
        message: "Profile image is required.",
      }),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords must match.",
      });
    }
  });

type FormValues = z.infer<typeof formSchema>;
const TOTAL_STEPS = 3;
const stepFields: (keyof FormValues)[][] = [
  ["firstName", "lastName", "username"],
  ["email", "phone", "password", "confirmPassword"],
  ["dateOfBirth", "profileImage"],
];

export function JoinForm() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      dateOfBirth: "",
      profileImage: undefined,
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<FormValues>;
      form.reset({
        firstName: parsed.firstName ?? "",
        lastName: parsed.lastName ?? "",
        username: parsed.username ?? "",
        email: parsed.email ?? "",
        phone: parsed.phone ?? "",
        password: parsed.password ?? "",
        confirmPassword: parsed.confirmPassword ?? "",
        dateOfBirth: parsed.dateOfBirth ?? "",
        profileImage: undefined,
      });
    } catch {
    }
  }, [form]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const subscription = form.watch((value) => {
      const { profileImage, ...serialisable } = value;
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(serialisable)
        );
      } catch {
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  async function nextStep() {
    const fields = stepFields[step];
    const valid = await form.trigger(fields as any);
    if (!valid) return;
    if (step < TOTAL_STEPS - 1) {
      setStep((prev) => prev + 1);
    }
  }

  function prevStep() {
    if (step > 0) {
      setStep((prev) => prev - 1);
    }
  }
  async function handleFinalSubmit() {
    const valid = await form.trigger(stepFields[2] as any);
    if (!valid) return;
    const values = form.getValues() as FormValues;

    console.log("Form submitted:", values);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setImagePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setSubmitted(true);
  }

  const renderStepFields = () => {
    if (step === 0)
      return (
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  First name <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Your first name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Last name <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Your last name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Username <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Your username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      );
    if (step === 1)
      return (
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Email <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Your email"
                    autoComplete="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Phone number <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Your phone number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Password <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Your password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Confirm password <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      );
    
    return (
      <div className="space-y-4">
        <FormField
          control={form.control}
          name="dateOfBirth"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Date of birth <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="profileImage"
          render={({ field }) => {
            const files = field.value as FileList | undefined;
            const hasFile = files && files.length > 0;
            const clearImage = () => {
              field.onChange(undefined);
              setImagePreview((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return null;
              });
            };
            return (
              <FormItem>
                <FormLabel>
                  Profile image <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <div>
                    <label
                      className={cn(
                        "mt-1 flex w-full cursor-pointer flex-col justify-center rounded-xl border text-sm overflow-hidden",
                        hasFile || imagePreview
                          ? "border-slate-200 bg-slate-100"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                      )}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const files = e.target.files ?? undefined;
                          field.onChange(files);
                          if (files && files[0]) {
                            const file = files[0];
                            const url = URL.createObjectURL(file);
                            setImagePreview((prev) => {
                              if (prev) URL.revokeObjectURL(prev);
                              return url;
                            });
                          } else {
                            clearImage();
                          }
                        }}
                      />
                      {imagePreview ? (
                        <div className="relative h-52 w-full">
                          <img
                            src={imagePreview}
                            alt="Profile preview"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              clearImage();
                            }}
                            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white text-base"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <div className="flex h-44 w-full flex-col items-center justify-center gap-2 text-slate-500">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-lg">
                            🖼️
                          </div>
                          <span>Browse or Drop Image</span>
                        </div>
                      )}
                    </label>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
      </div>
    );
  };
  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <Card className="w-[480px] h-[260px] bg-white rounded-[8px] border border-[#E5E7EB] shadow-sm p-8 flex flex-col justify-center">
          <div className="flex flex-col gap-6">
            <div className="h-12 w-12">
              <Image
                src="/logo.png"
                alt="Logo"
                width={48}
                height={48}
                className="h-12 w-12"
              />
            </div>
            <div className="space-y-2">
              <h1 className="text-[28px] font-semibold text-slate-900 flex items-center gap-1">
                You&apos;re All Set! <span>🔥</span>
              </h1>
              <p className="text-[17px] text-slate-500">
                We&apos;ve received your submission. Thank you!
              </p>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Card className="w-[480px] h-[655px] bg-white rounded-[8px] border border-[#E5E7EB] shadow-sm p-8 overflow-hidden">
        <Form {...form}>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="h-full flex flex-col justify-between"
          >
            <div className="flex flex-col gap-6">
              <div className="h-12 w-12">
                <Image
                  src="/logo.png"
                  alt="Logo"
                  width={48}
                  height={48}
                  className="h-12 w-12"
                />
              </div>
              <div className="space-y-1">
                <h1 className="text-[28px] font-semibold leading-tight flex items-center gap-2">
                  Join Us! <span>😎</span>
                </h1>
                <p className="text-[16px] text-slate-500">
                  Please provide all current information accurately.
                </p>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="mt-2"
                >
                  {renderStepFields()}
                </motion.div>
              </AnimatePresence>
            </div>
            {step === 0 ? (
              <div className="mt-6">
                <Button
                  type="button"
                  onClick={nextStep}
                  className="w-full h-[48px] rounded-[6px] bg-black text-white hover:bg-black/90"
                >
                  Continue 1/3  ›
                </Button>
              </div>
            ) : (
              <div className="mt-6 flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  className="h-[48px] px-6 rounded-[6px] border border-[#D1D5DB]"
                >
                  ‹ Back
                </Button>
                {step === TOTAL_STEPS - 1 ? (
                  <Button
                    type="button"
                    onClick={handleFinalSubmit}
                    className="h-[48px] px-6 rounded-[6px] bg-black text-white hover:bg-black/90 flex-1 ml-4"
                  >
                    Submit 3/3  ›
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="h-[48px] px-6 rounded-[6px] bg-black text-white hover:bg-black/90 flex-1 ml-4"
                  >
                    Continue 2/3  ›
                  </Button>
                )}
              </div>
            )}
          </form>
        </Form>
      </Card>
    </motion.div>
  );
}