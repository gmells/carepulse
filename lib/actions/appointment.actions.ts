"use server";

import { revalidatePath } from "next/cache";
import { ID, Query } from "node-appwrite";

import {
  APPOINTMENT_COLLECTION_ID,
  DATABASE_ID,
  NotConfiguredError,
  appwrite,
} from "../appwrite.config";
import { formatDateTime, parseStringify } from "../utils";
import { isAdmin } from "./admin.actions";
import type { Appointment } from "@/types/appwrite.types";

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof NotConfiguredError ? error.message : fallback;

export const createAppointment = async (
  appointment: CreateAppointmentParams
): Promise<ActionResult<{ appointment: Appointment }>> => {
  try {
    const newAppointment = await appwrite().databases.createDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      ID.unique(),
      { ...appointment, schedule: new Date(appointment.schedule).toISOString() }
    );
    revalidatePath("/admin");
    return { appointment: parseStringify(newAppointment) as unknown as Appointment };
  } catch (error) {
    console.error("An error occurred while creating a new appointment:", error);
    return { error: errorMessage(error, "Could not create the appointment. Try again.") };
  }
};

export const getAppointment = async (appointmentId: string): Promise<Appointment | null> => {
  try {
    const appointment = await appwrite().databases.getDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    );
    return parseStringify(appointment) as unknown as Appointment;
  } catch (error) {
    console.error("An error occurred while retrieving the appointment:", error);
    return null;
  }
};

export type AppointmentStats = {
  totalCount: number;
  scheduledCount: number;
  pendingCount: number;
  cancelledCount: number;
  documents: Appointment[];
  error?: string;
};

export const getRecentAppointmentList = async (): Promise<AppointmentStats> => {
  const empty = { totalCount: 0, scheduledCount: 0, pendingCount: 0, cancelledCount: 0, documents: [] };
  if (!(await isAdmin())) return { ...empty, error: "Not authorised." };

  try {
    const appointments = await appwrite().databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [Query.orderDesc("$createdAt"), Query.limit(100), Query.select(["*", "patient.*"])]
    );
    const documents = appointments.documents as unknown as Appointment[];
    const count = (status: Status) => documents.filter((a) => a.status === status).length;

    return parseStringify({
      totalCount: appointments.total,
      scheduledCount: count("scheduled"),
      pendingCount: count("pending"),
      cancelledCount: count("cancelled"),
      documents,
    });
  } catch (error) {
    console.error("An error occurred while retrieving the recent appointments:", error);
    return { ...empty, error: errorMessage(error, "Could not load appointments.") };
  }
};

// Best effort: SMS needs an Appwrite Messaging provider (e.g. Twilio). If none
// is set up the update still succeeds and the failure is only logged.
const sendSMSNotification = async (userId: string, content: string) => {
  try {
    await appwrite().messaging.createSms(ID.unique(), content, [], [userId]);
  } catch (error) {
    console.warn("SMS notification not sent:", (error as Error)?.message ?? error);
  }
};

export const updateAppointment = async ({
  appointmentId,
  userId,
  timeZone,
  appointment,
  type,
}: UpdateAppointmentParams): Promise<ActionResult<{ appointment: Appointment }>> => {
  if (!(await isAdmin())) return { error: "Not authorised." };

  try {
    const updated = await appwrite().databases.updateDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId,
      {
        ...appointment,
        ...(appointment.schedule && {
          schedule: new Date(appointment.schedule).toISOString(),
        }),
      }
    );

    const when = formatDateTime(appointment.schedule ?? updated.schedule, timeZone).dateTime;
    const message =
      type === "schedule"
        ? `Greetings from CarePulse. Your appointment is confirmed for ${when} with Dr. ${appointment.primaryPhysician}.`
        : `Greetings from CarePulse. We regret to inform you that your appointment for ${when} is cancelled. Reason: ${appointment.cancellationReason}.`;
    await sendSMSNotification(userId, message);

    revalidatePath("/admin");
    return { appointment: parseStringify(updated) as unknown as Appointment };
  } catch (error) {
    console.error("An error occurred while updating the appointment:", error);
    return { error: errorMessage(error, "Could not update the appointment. Try again.") };
  }
};
