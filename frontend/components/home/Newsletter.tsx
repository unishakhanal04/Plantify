"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { NewsletterFormData, newsletterSchema } from "../../schemas/newsletter.schema";
import { newsletterService } from "../../services/newsletter.service";
import Button from "../common/Button";

export default function Newsletter() {
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterFormData>({ resolver: zodResolver(newsletterSchema), defaultValues: { email: "" } });

  const onSubmit = async ({ email }: NewsletterFormData) => {
    setDone(false);
    try {
      await newsletterService.subscribe(email);
      reset();
      setDone(true);
    } catch (error) {
      setError("email", { message: (error as Error).message });
    }
  };

  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className="mx-auto max-w-5xl px-5 pb-16 pt-12 md:px-20 2xl:max-w-[1760px]">
      <div className="flex flex-col items-center gap-4 rounded-sm bg-[#31563c] px-6 py-12 text-center md:px-16">
        <h2 id="newsletter-title" className="headline !text-white">
          Let&apos;s Talk
        </h2>
        <p className="max-w-md text-pretty text-[#e5ebdd]">
          Leave your email to join our list for future news about seasonal arrivals and practical plant care.
        </p>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-2 w-full max-w-md">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              autoComplete="email"
              aria-label="Email address"
              placeholder="Email Address"
              aria-invalid={Boolean(errors.email)}
              aria-describedby="newsletter-feedback"
              className="h-11 min-w-0 rounded-sm border border-[#e6e4da] bg-white px-4 text-[#302b3d] placeholder:text-[#6e7068] focus-visible:outline-white max-sm:shrink-0 sm:flex-1"
              {...register("email")}
            />
            <Button type="submit" variant="light" disabled={isSubmitting}>
              {isSubmitting ? "Subscribing…" : "Subscribe"}
            </Button>
          </div>
          <p id="newsletter-feedback" role="status" className={`text-sm ${errors.email || done ? "mt-3" : ""} ${errors.email ? "text-[#ffc7ab]" : "text-[#e5ebdd]"}`}>
            {errors.email?.message ?? (done && "Thank you, you are on the list. Your email address is saved.")}
          </p>
        </form>
      </div>
    </section>
  );
}
