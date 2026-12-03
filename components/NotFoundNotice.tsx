import Link from "next/link";

// Shown when a user or record can't be loaded (bad link, or Appwrite not configured).
export const NotFoundNotice = ({ message }: { message: string }) => (
  <div className="flex h-screen flex-col items-center justify-center gap-4 px-6 text-center">
    <p className="text-16-regular text-dark-700">{message}</p>
    <Link href="/" className="text-green-500">
      Back to start
    </Link>
  </div>
);
