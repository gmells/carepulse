import Image from "next/image";
import Link from "next/link";

import { AppointmentTable } from "@/components/AppointmentTable";
import { PasskeyModal } from "@/components/PasskeyModal";
import { StatCard } from "@/components/StatCard";
import { adminLogout, isAdmin } from "@/lib/actions/admin.actions";
import { getRecentAppointmentList } from "@/lib/actions/appointment.actions";

export const dynamic = "force-dynamic";

const AdminPage = async () => {
  if (!(await isAdmin())) return <PasskeyModal />;

  const appointments = await getRecentAppointmentList();

  return (
    <div className="mx-auto flex max-w-7xl flex-col space-y-14">
      <header className="admin-header">
        <Link href="/" className="cursor-pointer">
          <Image
            src="/assets/icons/logo-full.svg"
            height={32}
            width={162}
            alt="CarePulse"
            className="h-8 w-fit"
          />
        </Link>
        <div className="flex items-center gap-6">
          <p className="text-16-semibold">Admin Dashboard</p>
          <form action={adminLogout}>
            <button type="submit" className="text-14-regular text-dark-700 hover:text-white">
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="admin-main">
        <section className="w-full space-y-4">
          <h1 className="header">Welcome 👋</h1>
          <p className="text-dark-700">Start the day with managing new appointments</p>
        </section>

        {appointments.error && <p className="shad-error">{appointments.error}</p>}

        <section className="admin-stat">
          <StatCard
            type="appointments"
            count={appointments.scheduledCount}
            label="Scheduled appointments"
            icon="/assets/icons/appointments.svg"
          />
          <StatCard
            type="pending"
            count={appointments.pendingCount}
            label="Pending appointments"
            icon="/assets/icons/pending.svg"
          />
          <StatCard
            type="cancelled"
            count={appointments.cancelledCount}
            label="Cancelled appointments"
            icon="/assets/icons/cancelled.svg"
          />
        </section>

        <AppointmentTable appointments={appointments.documents} />
      </main>
    </div>
  );
};

export default AdminPage;
