"use server";

import supabase from "@/config/supabase-config";
import { errorResponse, successResponse } from "@/helpers/request-responses";
import { IBooking, IBookingMember } from "@/interfaces";

export const createBooking = async (
  payload: Partial<IBooking>,
  membersData: IBookingMember[],
  newBookingTicketsCount: number
) => {
  try {
    // step 1 - insert booking , get booking id
    const bookingResponse = await supabase
      .from("bookings")
      .insert([payload])
      .select();
    if (bookingResponse.error) {
      return errorResponse(
        bookingResponse.error.message || "Failed to create booking"
      );
    }

    const booking = bookingResponse.data[0] as IBooking;
    const bookingId = booking.id;

    // step 2 - loop through members and add booking_id for each member , and insert them into booking_members table
    const membersWithBookingIdPackageId = membersData.map((member) => ({
      ...member,
      booking_id: bookingId,
      package_id: payload.package_id,
    }));

    const membersResponse = await supabase
      .from("booking_members")
      .insert(membersWithBookingIdPackageId);

    if (membersResponse.error) {
      return errorResponse(
        membersResponse.error.message || "Failed to add booking members"
      );
    }

    // update booked_tickets_count in packages table
    const packageResponse = await supabase
      .from("packages")
      .update({
        booked_tickets_count: newBookingTicketsCount,
      })
      .eq("id", payload.package_id);

    if (packageResponse.error) {
      return errorResponse(
        packageResponse.error.message ||
          "Failed to update package tickets count"
      );
    }

    return successResponse(null, "Booking created successfully");
  } catch (error) {
    console.error("Error creating booking:", error);
    return errorResponse("An unexpected error occurred while creating booking");
  }
};

export const getBookingsByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "* , booking_members(*) , packageData:packages(name , start_date_time , end_date_time)"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return errorResponse(error.message || "Failed to fetch bookings");
  }

  return successResponse(data, "Bookings fetched successfully");
};

export const getAllBookings = async () => {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "* , booking_members(*) , packageData:packages(name , start_date_time , end_date_time) , userData:user_profiles(*)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return errorResponse(error.message || "Failed to fetch all bookings");
  }

  return successResponse(data, "All bookings fetched successfully");
};

export const updateBookingData = async (payload: Partial<IBooking>) => {
  const { data, error } = await supabase
    .from("bookings")
    .update(payload)
    .eq("id", payload.id);

  if (error) {
    return errorResponse(error.message || "Failed to update booking");
  }

  return successResponse(null, "Booking updated successfully");
};

export const getAllMembersInAllBookings = async () => {
  const { data, error } = await supabase
    .from("booking_members")
    .select("* , bookingData:bookings(*) , packageData:packages(name)")
    .order("created_at", { ascending: false });

  if (error) {
    return errorResponse(
      error.message || "Failed to fetch all booking members"
    );
  }

  return successResponse(data, "All booking members fetched successfully");
};
