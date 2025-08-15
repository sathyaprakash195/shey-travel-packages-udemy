"use client";
import BookingCard from "@/components/functional/booking-card";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import Spinner from "@/components/ui/spinner";
import usersGlobalStore, {
  IUsersGlobalStore,
} from "@/global-store/users-store";
import { IBooking } from "@/interfaces";
import { getBookingsByUserId } from "@/server-actions/booking";
import React, { useEffect } from "react";

function UserBookingsPage() {
  const { user } = usersGlobalStore() as IUsersGlobalStore;
  const [bookings, setBookings] = React.useState<IBooking[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);

  const fetchBookings = async () => {
    setLoading(true);
    const response = await getBookingsByUserId(user?.id || "");
    if (response.success) {
      setBookings(response.data as IBooking[]);
      console.log("Bookings fetched:", response.data);
    } else {
      setBookings([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  return (
    <div className="flex flex-col gap-5">
      <PageTitle title="My Bookings" />

      {loading && <Spinner />}

      {!loading && bookings.length === 0 && (
        <InfoMessage message="You have no bookings yet." />
      )}

      {!loading && bookings.length > 0 && (
        <div className="flex flex-col gap-10 mt-5">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
}

export default UserBookingsPage;
