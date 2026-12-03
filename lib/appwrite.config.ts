import "server-only";
import * as sdk from "node-appwrite";

export const {
  NEXT_PUBLIC_ENDPOINT: ENDPOINT,
  PROJECT_ID,
  API_KEY,
  DATABASE_ID,
  PATIENT_COLLECTION_ID,
  APPOINTMENT_COLLECTION_ID,
  NEXT_PUBLIC_BUCKET_ID: BUCKET_ID,
} = process.env;

export const isAppwriteConfigured = () =>
  Boolean(ENDPOINT && PROJECT_ID && API_KEY && DATABASE_ID);

export class NotConfiguredError extends Error {
  constructor() {
    super("Appwrite is not configured. Copy .env.example to .env.local and fill it in.");
  }
}

// Built on first use so a missing config doesn't break the build or every page.
let services:
  | {
      databases: sdk.Databases;
      users: sdk.Users;
      messaging: sdk.Messaging;
      storage: sdk.Storage;
    }
  | undefined;

export const appwrite = () => {
  if (!isAppwriteConfigured()) throw new NotConfiguredError();
  if (!services) {
    const client = new sdk.Client()
      .setEndpoint(ENDPOINT!)
      .setProject(PROJECT_ID!)
      .setKey(API_KEY!);
    services = {
      databases: new sdk.Databases(client),
      users: new sdk.Users(client),
      messaging: new sdk.Messaging(client),
      storage: new sdk.Storage(client),
    };
  }
  return services;
};
