"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useState } from "react";
import { useForm } from "react-hook-form";

import CustomFormField from "@/components/CustomFormField";
import SubmitButton from "@/components/SubmitButton";
import { Form } from "@/components/ui/form";
import { SelectItem } from "@/components/ui/select";
import { Doctors, FormFieldType } from "@/constants";
import { createAppointment, updateAppointment } from "@/lib/actions/appointment.actions";
import { type AppointmentFormValues, getAppointmentSchema } from "@/lib/validation";
import type { Appointment } from "@/types/appwrite.types";

type AppointmentFormProps = {
  userId: string;
  patientId: string;
  type: "create" | "schedule" | "cancel";
  appointment?: Appointment;
  setOpen?: Dispatch<SetStateAction<boolean>>;
};

const STATUS: Record<AppointmentFormProps["type"], Status> = {
  create: "pending",
  schedule: "scheduled",
  cancel: "cancelled",
};

const BUTTON_LABEL: Record<AppointmentFormProps["type"], string> = {
  create: "Submit appointment",
  schedule: "Schedule appointment",
  cancel: "Cancel appointment",
};

const AppointmentForm = ({ userId, patientId, type, appointment, setOpen }: AppointmentFormProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(getAppointmentSchema(type)),
    defaultValues: {
      primaryPhysician: appointment?.primaryPhysician ?? "",
      schedule: appointment ? new Date(appointment.schedule) : new Date(Date.now()),
      reason: appointment?.reason ?? "",
      note: appointment?.note ?? "",
      cancellationReason: appointment?.cancellationReason ?? "",
    },
  });

  const onSubmit = async (values: AppointmentFormValues) => {
    setIsLoading(true);
    setError("");
    const status = STATUS[type];

    if (type === "create") {
      const result = await createAppointment({
        userId,
        patient: patientId,
        primaryPhysician: values.primaryPhysician,
        schedule: new Date(values.schedule),
        reason: values.reason ?? "",
        status,
        note: values.note,
      });
      if ("appointment" in result) {
        form.reset();
        router.push(
          `/patients/${userId}/new-appointment/success?appointmentId=${result.appointment.$id}`
        );
        return;
      }
      setError(result.error);
    } else if (appointment) {
      const result = await updateAppointment({
        userId,
        appointmentId: appointment.$id,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        appointment: {
          primaryPhysician: values.primaryPhysician,
          schedule: new Date(values.schedule),
          status,
          cancellationReason: values.cancellationReason,
        },
        type,
      });
      if ("appointment" in result) {
        setOpen?.(false);
        form.reset();
        router.refresh();
      } else {
        setError(result.error);
      }
    }
    setIsLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-6">
        {type === "create" && (
          <section className="mb-12 space-y-4">
            <h1 className="header">New Appointment</h1>
            <p className="text-dark-700">Request a new appointment in 10 seconds.</p>
          </section>
        )}

        {type !== "cancel" && (
          <>
            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="primaryPhysician"
              label="Doctor"
              placeholder="Select a doctor"
            >
              {Doctors.map((doctor) => (
                <SelectItem key={doctor.name} value={doctor.name}>
                  <div className="flex cursor-pointer items-center gap-2">
                    <Image
                      src={doctor.image}
                      width={32}
                      height={32}
                      alt={doctor.name}
                      className="rounded-full border border-dark-500"
                    />
                    <p>{doctor.name}</p>
                  </div>
                </SelectItem>
              ))}
            </CustomFormField>

            <CustomFormField
              fieldType={FormFieldType.DATE_PICKER}
              control={form.control}
              name="schedule"
              label="Expected appointment date"
              showTimeSelect
              dateFormat="MM/dd/yyyy  -  h:mm aa"
            />

            <div className={`flex flex-col gap-6 ${type === "create" && "xl:flex-row"}`}>
              <CustomFormField
                fieldType={FormFieldType.TEXTAREA}
                control={form.control}
                name="reason"
                label="Appointment reason"
                placeholder="Annual monthly check-up"
                disabled={type === "schedule"}
              />
              <CustomFormField
                fieldType={FormFieldType.TEXTAREA}
                control={form.control}
                name="note"
                label="Comments/notes"
                placeholder="Prefer afternoon appointments, if possible"
                disabled={type === "schedule"}
              />
            </div>
          </>
        )}

        {type === "cancel" && (
          <CustomFormField
            fieldType={FormFieldType.TEXTAREA}
            control={form.control}
            name="cancellationReason"
            label="Reason for cancellation"
            placeholder="Urgent meeting came up"
          />
        )}

        {error && <p className="shad-error text-14-regular">{error}</p>}

        <SubmitButton
          isLoading={isLoading}
          className={`${type === "cancel" ? "shad-danger-btn" : "shad-primary-btn"} w-full`}
        >
          {BUTTON_LABEL[type]}
        </SubmitButton>
      </form>
    </Form>
  );
};

export default AppointmentForm;
