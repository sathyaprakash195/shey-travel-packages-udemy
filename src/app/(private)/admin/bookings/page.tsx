"use client";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import Spinner from "@/components/ui/spinner";
import { IBooking } from "@/interfaces";
import { getAllBookings, updateBookingData } from "@/server-actions/booking";
import React, { useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import BookingCard from "@/components/functional/booking-card";
import toast from "react-hot-toast";
import dayjs from "dayjs";

function AdminBookingsPage() {
  const [bookings, setBookings] = useState<IBooking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [openBookingDetails, setOpenBookingDetails] = useState<boolean>(false);
  const [selectedBooking, setSelectedBooking] = useState<IBooking | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    const response = await getAllBookings();
    if (response.success) {
      setBookings(response.data);
    } else {
      setBookings([]);
    }
    setLoading(false);
  };

  const handleCancelBooking = async (bookingId: string) => {
    setLoading(true);
    const response = await updateBookingData({
      id: bookingId,
      status: "cancelled",
    });
    if (response.success) {
      const updatedBookings = bookings.map((booking) =>
        booking.id === bookingId ? { ...booking, status: "cancelled" } : booking
      );
      setBookings(updatedBookings);
    } else {
      toast.error(response.message);
    }
    setLoading(false);
  };

  const isCancelEligible = (booking: IBooking) => {
    if (booking.status === "cancelled") return false;

    const bookingStartDate = dayjs(booking.packageData?.start_date_time);
    const currentDate = dayjs();

    if (bookingStartDate.isBefore(currentDate)) {
      return false; // Cannot cancel if the booking start date is in the past
    }

    return true;
  };

  React.useEffect(() => {
    fetchBookings();
  }, []);

  const columns = [
    "Booking Id",
    "Package",
    "Customer / User",
    "Total Members",
    "Booked On",
    "Status",
    "Actions",
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageTitle title="All Bookings" />

      {loading && <Spinner />}

      {!loading && bookings.length === 0 && (
        <InfoMessage message="No bookings found." />
      )}

      {!loading && bookings.length > 0 && (
        <div>
          {" "}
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
              {bookings.map((booking: IBooking) => (
                <TableRow key={booking.id}>
                  <TableCell>{booking.id}</TableCell>
                  <TableCell>{booking.packageData?.name || "N/A"}</TableCell>
                  <TableCell>{booking.userData?.name || "N/A"}</TableCell>
                  <TableCell>{booking.total_members}</TableCell>
                  <TableCell>{getDateTimeFormat(booking.created_at)}</TableCell>
                  <TableCell>{booking.status.toUpperCase()}</TableCell>

                  <TableCell>
                    <div className="p-3 flex gap-5">
                      <button
                        className="text-sm text-gray-700 cursor-pointer border p-2 rounded"
                        onClick={() => {
                          setSelectedBooking(booking);
                          setOpenBookingDetails(true);
                        }}
                      >
                        View Details
                      </button>

                      {isCancelEligible(booking) && (
                        <button
                          className="text-sm text-red-900 cursor-pointer border p-2 rounded"
                          onClick={() => {
                            handleCancelBooking(booking.id);
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {openBookingDetails && selectedBooking && (
        <Dialog open={openBookingDetails} onOpenChange={setOpenBookingDetails}>
          <DialogContent className="sm:max-w-[1000px] h-[620px] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
            </DialogHeader>

            <BookingCard booking={selectedBooking} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

export default AdminBookingsPage;
