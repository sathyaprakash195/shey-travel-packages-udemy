"use server";

import supabase from "@/config/supabase-config";
import { errorResponse, successResponse } from "@/helpers/request-responses";
import { IBooking } from "@/interfaces";
import dayjs from "dayjs";

export const getUserDashboardData = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select("* , packageData:packages(*)")
      .eq("user_id", userId);

    if (error) {
      throw new Error(error.message);
    }

    const responseData: any = {
      totalTrips: 0,
      completedTrips: 0,
      upcomingTrips: 0,
      cancelledTrips: 0,
      upcomingTripsList: [],
    };

    data?.forEach((booking: IBooking) => {
      // if booking is not cancelled and in the future, it's an upcoming trip
      if (
        booking.status !== "cancelled" &&
        dayjs(booking!.packageData!.start_date_time).isAfter(dayjs())
      ) {
        responseData.upcomingTrips++;
        responseData.upcomingTripsList.push(booking);
      }

      // if booking is completed, increment completed trips
      if (
        booking.status !== "cancelled" &&
        dayjs(booking!.packageData!.end_date_time).isBefore(dayjs())
      ) {
        responseData.completedTrips++;
      }

      // if booking is cancelled, increment cancelled trips
      if (booking.status === "cancelled") {
        responseData.cancelledTrips++;
      }

      responseData.totalTrips++;
    });

    return successResponse(
      responseData,
      "User dashboard data fetched successfully"
    );
  } catch (error: any) {
    return errorResponse(error.message);
  }
};


export const getAdminDashboardData = async () => {
  try {
    const [packagesResponse , usersResponse, bookingsResponse] = await Promise.all([
      supabase.from("packages").select("*"),
      supabase.from("user_profiles").select("*"),
      supabase.from("bookings").select("*")
    ]);

    if(packagesResponse.error || usersResponse.error || bookingsResponse.error) {
      throw new Error('Error fetching data dashboard data');
    }

    let responseData = {
      totalPackages: packagesResponse.data.length,
      totalUsers: usersResponse.data.length,
      totalBookings: 0,
      totalRevenueFromNonCancelledTrips: 0,
    }

    for (const booking of bookingsResponse.data) {
      if (booking.status !== "cancelled") {
        responseData.totalBookings++;
        responseData.totalRevenueFromNonCancelledTrips += booking.total_price || 0;
      }
    }

    return successResponse(responseData, "Admin dashboard data fetched successfully");
  } catch (error: any) {
    return errorResponse(error.message);
    
  }
}


