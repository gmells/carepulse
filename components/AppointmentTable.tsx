import Image from "next/image";

import { Doctors } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import type { Appointment } from "@/types/appwrite.types";
import { AppointmentModal } from "./AppointmentModal";
import { StatusBadge } from "./StatusBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

export const AppointmentTable = ({ appointments }: { appointments: Appointment[] }) => (
  <div className="data-table">
    <Table className="shad-table">
      <TableHeader>
        <TableRow className="shad-table-row-header">
          <TableHead>#</TableHead>
          <TableHead>Patient</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Appointment</TableHead>
          <TableHead>Doctor</TableHead>
          <TableHead className="pl-4">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.length ? (
          appointments.map((appointment, index) => {
            const doctor = Doctors.find((d) => d.name === appointment.primaryPhysician);
            const patient = appointment.patient;
            return (
              <TableRow key={appointment.$id} className="shad-table-row">
                <TableCell className="text-14-medium">{index + 1}</TableCell>
                <TableCell className="text-14-medium">{patient?.name ?? "—"}</TableCell>
                <TableCell className="min-w-[115px]">
                  <StatusBadge status={appointment.status} />
                </TableCell>
                <TableCell className="text-14-regular min-w-[100px]">
                  {formatDateTime(appointment.schedule).dateTime}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {doctor && (
                      <Image
                        src={doctor.image}
                        alt="doctor"
                        width={100}
                        height={100}
                        className="size-8"
                      />
                    )}
                    <p className="whitespace-nowrap">Dr. {appointment.primaryPhysician}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <AppointmentModal
                      patientId={patient?.$id ?? ""}
                      userId={appointment.userId}
                      appointment={appointment}
                      type="schedule"
                    />
                    <AppointmentModal
                      patientId={patient?.$id ?? ""}
                      userId={appointment.userId}
                      appointment={appointment}
                      type="cancel"
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableRow>
            <TableCell colSpan={6} className="h-24 text-center">
              No appointments yet.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  </div>
);
