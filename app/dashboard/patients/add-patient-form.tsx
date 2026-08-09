"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addPatient } from "./patient-actions";
import { addPatientSchema, type AddPatientInput } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

export function AddPatientForm() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  const form = useForm<AddPatientInput>({
    resolver: zodResolver(addPatientSchema),
    defaultValues: {
      name: "",
      dob: "",
      room: "",
      condition: "",
      guardianEmail: "",
    },
  });

  const onSubmit = async (data: AddPatientInput) => {
    setMessage(null);
    const result = await addPatient(data);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    router.push("/dashboard/patients");
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-lg">
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Name</FieldLabel>
              <Input
                {...field}
                id={field.name}
                placeholder="Emma Carter"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="dob"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Date of Birth</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="date"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="room"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Room (optional)</FieldLabel>
              <Input {...field} id={field.name} placeholder="204A" />
            </Field>
          )}
        />

        <Controller
          name="condition"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Condition (optional)</FieldLabel>
              <Input {...field} id={field.name} placeholder="Asthma" />
            </Field>
          )}
        />

        <Controller
          name="guardianEmail"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Guardian Email (optional)
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="email"
                placeholder="parent@email.com"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : "Add patient"}
          </Button>
          {message && (
            <span className="text-sm text-destructive">{message}</span>
          )}
        </div>
      </FieldGroup>
    </form>
  );
}
