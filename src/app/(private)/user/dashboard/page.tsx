"use client";
import DashboardCard from "@/components/functional/dashboard-card";
import PageTitle from "@/components/ui/page-title";
import Spinner from "@/components/ui/spinner";
import usersGlobalStore, {
  IUsersGlobalStore,
} from "@/global-store/users-store";
import { getUserDashboardData } from "@/server-actions/dashboard";
import React, { useEffect } from "react";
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
import { IBooking } from "@/interfaces";
import { getDateTimeFormat } from "@/helpers/date-time-formats";
import { useRouter } from "next/navigation";

function UserDashboardPage() {
  const [dashboardData, setDashboardData] = React.useState({
    totalTrips: 0,
    upcomingTrips: 0,
    cancelledTrips: 0,
    completedTrips: 0,
    upcomingTripsList: [],
  });
  const { user } = usersGlobalStore() as IUsersGlobalStore;
  const [loading, setLoading] = React.useState(true);
  const router = useRouter();

  const fetchDashboardData = async () => {
    setLoading(true);
    const response = await getUserDashboardData(user?.id || "");
    if (response.success) {
      console.log("Dashboard data fetched successfully:", response.data);
      setDashboardData(response.data);
    } else {
      console.error("Error fetching dashboard data:", response.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const upcomingTripsColumns = [
    "Trip Name / Package",
    "Start Date & Time",
    "End Date & Time",
    "Actions",
  ];

  return (
    <div>
      <PageTitle title="User Dashboard" />

      {loading && <Spinner />}

      {!loading && (
        <div className="flex flex-col gap-10 mt-7">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            <DashboardCard
              label="Total Trips"
              value={dashboardData.totalTrips}
              description="Total trips booked by you"
            />

            <DashboardCard
              label="Upcoming Trips"
              value={dashboardData.upcomingTrips}
              description="Trips that are yet to happen"
            />

            <DashboardCard
              label="Completed Trips"
              value={dashboardData.completedTrips}
              description="Trips that have been completed"
            />

            <DashboardCard
              label="Cancelled Trips"
              value={dashboardData.cancelledTrips}
              description="Trips that have been cancelled"
            />
          </div>

          {dashboardData.upcomingTripsList.length > 0 && (
            <div className="flex flex-col gap-3">
              <h1 className="text-sm font-bold text-gray-700">
                Upcoming trips
              </h1>
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100">
                    {upcomingTripsColumns.map((column) => (
                      <TableHead
                        className="font-bold text-gray-800"
                        key={column}
                      >
                        {column}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.upcomingTripsList!.map((booking: IBooking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        {booking.packageData?.name || "N/A"}
                      </TableCell>
                      <TableCell>
                        {getDateTimeFormat(
                          booking.packageData!.start_date_time
                        )}
                      </TableCell>
                      <TableCell>
                        {getDateTimeFormat(booking.packageData!.end_date_time)}
                      </TableCell>
                      <TableCell>
                        <div className="p-3">
                          <button
                            className="text-sm underline text-gray-700 cursor-pointer"
                            onClick={() => router.push(`/user/bookings`)}
                          >
                            View Details
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default UserDashboardPage;
