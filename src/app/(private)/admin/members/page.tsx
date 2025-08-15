"use client";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import { getAllMembersInAllBookings } from "@/server-actions/booking";
import React from "react";
import { IBookingMember } from "@/interfaces";
import Spinner from "@/components/ui/spinner";
import toast from "react-hot-toast";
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
import { getDateTimeFormat } from "@/helpers/date-time-formats";

function AdminMembersPage() {
  const [members, setMembers] = React.useState<IBookingMember[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  const fetchMembers = async () => {
    setLoading(true);
    const response = await getAllMembersInAllBookings();
    if (response.success) {
      setMembers(response.data as IBookingMember[]);
      console.log("Members fetched successfully:", response.data);
    } else {
      toast.error(response.message || "Failed to fetch members");
    }
    setLoading(false);
  };

  React.useEffect(() => {
    fetchMembers();
  }, []);

  const columns = [
    "Member Id",
    "Name",
    "Email",
    "Phone",
    "Booking Id",
    "Booking Date",
    "Package Name",
    'Created At',
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageTitle title="Members" />

      {loading && <Spinner />}

      {!loading && members.length === 0 && (
        <InfoMessage message="No members found in any bookings." />
      )}

      {!loading && members.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
              {columns.map((column) => (
                <TableHead className="font-bold text-gray-800" key={column}>
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member: IBookingMember) => (
              <TableRow key={member.id}>
                <TableCell>{member.id}</TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.email}</TableCell>
                <TableCell>{member.mobile_number}</TableCell>
                <TableCell>{member.booking_id}</TableCell>
                <TableCell>
                  {getDateTimeFormat(member.bookingData!.created_at)}
                </TableCell>
                <TableCell>{member.packageData!.name || "N/A"}</TableCell>
                <TableCell>
                  <div className="p-2"> {getDateTimeFormat(member.created_at)}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default AdminMembersPage;
