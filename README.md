# CarePulse

A healthcare patient-management app built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**-style components and **Appwrite**.

## Features

- **Patient onboarding**: name, email and phone create (or find) the patient's account
- **Registration**: personal and medical details, insurance, ID type and an optional scanned ID upload, consent checkboxes
- **Book an appointment**: choose a doctor, date and time, reason and notes, then a confirmation page
- **Admin dashboard** (`/admin`, passkey protected): counts of scheduled, pending and cancelled appointments, and a table to schedule or cancel each one
- **SMS notifications** on schedule/cancel through Appwrite Messaging (optional: skipped if no SMS provider is set up)
- Forms validated with React Hook Form + Zod; friendly errors when the backend is not configured

## Run it locally

Requires Node.js 18.18 or newer.

```bash
git clone https://github.com/gmells/carepulse.git
cd carepulse
npm install
cp .env.example .env.local   # then fill it in (see below)
npm run dev                  # http://localhost:3000
```

Without Appwrite settings the app still starts; pages show a message instead of data.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (type-checked) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Appwrite setup

1. Create a project and an **API key** (scopes: users, databases, storage, messaging). Put the ids and key in `.env.local`.
2. Create a **database** with two collections:

   **patients**: `userId`, `name`, `email`, `phone`, `birthDate` (datetime), `gender` (enum: Male, Female, Other), `address`, `occupation`, `emergencyContactName`, `emergencyContactNumber`, `primaryPhysician`, `insuranceProvider`, `insurancePolicyNumber`, `allergies`, `currentMedication`, `familyMedicalHistory`, `pastMedicalHistory`, `identificationType`, `identificationNumber`, `identificationDocumentId`, `identificationDocumentUrl` (url), `treatmentConsent`, `disclosureConsent`, `privacyConsent` (booleans). Optional fields can be left not-required.

   **appointments**: `userId`, `schedule` (datetime), `status` (enum: pending, scheduled, cancelled), `primaryPhysician`, `reason`, `note`, `cancellationReason`, and `patient`: a many-to-one **relationship** to patients.
3. Optionally create a **storage bucket** for ID documents (`NEXT_PUBLIC_BUCKET_ID`).
4. Optionally add an SMS provider (e.g. Twilio) under Messaging for appointment texts.
5. Set `ADMIN_PASSKEY` to a 6-digit code. Open **Admin** on the home page and enter it; the server sets an httpOnly cookie for 8 hours.

## Project structure

```
app/                      routes: /, /patients/[userId]/register, /new-appointment, /success, /admin
components/               forms, admin table/modals, UI primitives (components/ui)
lib/actions/              server actions: patients, appointments, admin passkey
lib/appwrite.config.ts    Appwrite client (server only, created on first use)
lib/validation.ts         Zod schemas
constants/                doctors, ID types, form field types
```
