import { getDateTimeFormat } from "@/helpers/date-time-formats";
import { IBooking, IBookingMember } from "@/interfaces";
import React from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function BookingCard({ booking }: { booking: IBooking }) {
  const renderProperty = (label: string, value: string | number) => (
    <div className="flex flex-col">
      <span className="text-gray-500 text-xs mt-[2px]">{label}</span>
      <span className="font-semibold text-sm">{value}</span>
    </div>
  );

  const membersColumns = ["Name", "Email", "Mobile Number"];

  return (
    <div className="border border-gray-300 rounded p-4 flex flex-col gap-5">
      <div className="grid lg:grid-cols-3 gap-6">
        {renderProperty("Booking ID", booking.id)}
        {renderProperty("Package Name", booking.packageData!.name)}
        {renderProperty("Total Members", booking.total_members)}
        {renderProperty("Total Price", `$${booking.total_price.toFixed(2)}`)}
        {renderProperty("Status", booking.status)}
        {renderProperty("Booked On", getDateTimeFormat(booking.created_at))}
        {renderProperty("Payment ID", booking.payment_id || "N/A")}
        {renderProperty(
          "Package Start",
          getDateTimeFormat(booking.packageData!.start_date_time)
        )}
        {renderProperty(
          "Package End",
          getDateTimeFormat(booking.packageData!.end_date_time)
        )}
      </div>

      <hr className="border-gray-300" />

      <div className="flex flex-col gap-3">
        <h1 className="text-sm font-bold text-gray-700">Members Details</h1>

        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
              {membersColumns.map((column) => (
                <TableHead className="font-bold text-gray-800" key={column}>
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {booking!.booking_members!.map((member: IBookingMember) => (
              <TableRow key={member.id}>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>
                    <div className="p-3">{member.mobile_number}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default BookingCard;
