"use server";

import { ID, Query } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

import {
  BUCKET_ID,
  DATABASE_ID,
  ENDPOINT,
  NotConfiguredError,
  PATIENT_COLLECTION_ID,
  PROJECT_ID,
  appwrite,
} from "../appwrite.config";
import { parseStringify } from "../utils";
import type { Patient } from "@/types/appwrite.types";

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof NotConfiguredError ? error.message : fallback;

// Create an Appwrite user for the patient, or return the existing one
// with the same email.
export const createUser = async (
  user: CreateUserParams
): Promise<ActionResult<{ user: User }>> => {
  try {
    const { users } = appwrite();
    try {
      const newUser = await users.create(
        ID.unique(),
        user.email,
        user.phone,
        undefined,
        user.name
      );
      return { user: parseStringify(newUser) as unknown as User };
    } catch (error) {
      if ((error as { code?: number })?.code === 409) {
        const existing = await users.list([Query.equal("email", [user.email])]);
        if (existing.users[0]) {
          return { user: parseStringify(existing.users[0]) as unknown as User };
        }
      }
      throw error;
    }
  } catch (error) {
    console.error("An error occurred while creating a new user:", error);
    return { error: errorMessage(error, "Could not create your account. Try again.") };
  }
};

export const getUser = async (userId: string): Promise<User | null> => {
  try {
    const user = await appwrite().users.get(userId);
    return parseStringify(user) as unknown as User;
  } catch (error) {
    console.error("An error occurred while retrieving the user:", error);
    return null;
  }
};

export const registerPatient = async ({
  identificationDocument,
  ...patient
}: RegisterUserParams): Promise<ActionResult<{ patient: Patient }>> => {
  try {
    const { databases, storage } = appwrite();

    // Upload the ID document, if one was attached and a bucket is set.
    let file;
    const blob = identificationDocument?.get("blobFile") as Blob | null;
    const fileName = identificationDocument?.get("fileName") as string | null;
    if (blob && fileName && BUCKET_ID) {
      const inputFile = InputFile.fromBuffer(
        Buffer.from(await blob.arrayBuffer()),
        fileName
      );
      file = await storage.createFile(BUCKET_ID, ID.unique(), inputFile);
    }

    const newPatient = await databases.createDocument(
      DATABASE_ID!,
      PATIENT_COLLECTION_ID!,
      ID.unique(),
      {
        identificationDocumentId: file?.$id ?? null,
        identificationDocumentUrl: file
          ? `${ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${file.$id}/view?project=${PROJECT_ID}`
          : null,
        ...patient,
      }
    );

    return { patient: parseStringify(newPatient) as unknown as Patient };
  } catch (error) {
    console.error("An error occurred while registering the patient:", error);
    return { error: errorMessage(error, "Could not save your details. Try again.") };
  }
};

export const getPatient = async (userId: string): Promise<Patient | null> => {
  try {
    const patients = await appwrite().databases.listDocuments(
      DATABASE_ID!,
      PATIENT_COLLECTION_ID!,
      [Query.equal("userId", [userId])]
    );
    return patients.documents[0]
      ? (parseStringify(patients.documents[0]) as unknown as Patient)
      : null;
  } catch (error) {
    console.error("An error occurred while retrieving the patient:", error);
    return null;
  }
};
