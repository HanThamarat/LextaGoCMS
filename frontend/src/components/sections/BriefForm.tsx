"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { SlashConfetti } from "@/components/motion/SlashConfetti";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { briefSchema, type BriefValues } from "@/lib/validation/brief";
import { useCreateLeadMutation } from "@/store/leads/leadsApi";

/** "Quick brief" form — posts a lead to the backend (POST /api/leads) via RTK Query. */
export function BriefForm({ t }: { t: Dictionary["quote"]["form"] }) {
  const [createLead, { isLoading, isSuccess, isError }] = useCreateLeadMutation();
  const schema = useMemo(() => briefSchema(t.validation), [t.validation]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BriefValues>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", scope: "" } });

  const onSubmit = handleSubmit(async (values) => {
    const result = await createLead({ ...values, source: "website" });
    if (!("error" in result)) reset();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 rounded-xl bg-ink-950 p-6 sm:p-8">
      <h3 className="text-h4 text-paper-50">{t.title}</h3>
      <Input
        label={t.name}
        placeholder={t.namePlaceholder}
        autoComplete="name"
        maxLength={120}
        error={errors.name?.message}
        {...register("name")}
      />
      <Input
        label={t.email}
        type="email"
        placeholder={t.emailPlaceholder}
        autoComplete="email"
        maxLength={200}
        error={errors.email?.message}
        {...register("email")}
      />
      <Input
        label={t.scope}
        placeholder={t.scopePlaceholder}
        maxLength={500}
        error={errors.scope?.message}
        {...register("scope")}
      />
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <span className="relative inline-flex">
          <Button
            type="submit"
            variant="accent"
            disabled={isLoading}
            icon={isLoading ? <Spinner /> : isSuccess ? <CheckIcon size={18} strokeWidth={3} /> : undefined}
          >
            {isLoading ? t.sending : isSuccess ? t.sent : t.submit}
          </Button>
          {isSuccess && <SlashConfetti />}
        </span>
        <p role="status" aria-live="polite" className="text-label-s">
          {isSuccess && <span className="text-lime-400">{t.success}</span>}
          {isError && <span className="text-coral-500">{t.error}</span>}
        </p>
      </div>
    </form>
  );
}
