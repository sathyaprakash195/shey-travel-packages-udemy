"use client";
import DashboardCard from "@/components/functional/dashboard-card";
import PageTitle from "@/components/ui/page-title";
import Spinner from "@/components/ui/spinner";
import {
  getAdminDashboardData,
} from "@/server-actions/dashboard";
import React, { useEffect } from "react";

function AdminDashboardPage() {
  const [dashboardData, setDashboardData] = React.useState({
    totalPackages: 0,
    totalUsers: 0,
    totalBookings: 0,
    totalRevenueFromNonCancelledTrips: 0,
  });

  const [loading, setLoading] = React.useState(true);


  const fetchDashboardData = async () => {
    setLoading(true);
    const response = await getAdminDashboardData();
    if (response.success) {
      console.log("Dashboard data fetched successfully:", response.data);
      setDashboardData(response.data);
    } else {
      console.error("Error fetching dashboard data:", response.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div>
      <PageTitle title="User Dashboard" />

      {loading && <Spinner />}

      {!loading && (
        <div className="flex flex-col gap-10 mt-7">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            <DashboardCard
              label="Total Packages"
              value={dashboardData.totalPackages}
              description="Total packages available"
            />

            <DashboardCard
              label="Total Users"
              value={dashboardData.totalUsers}
              description="Total registered users"
            />

            <DashboardCard
              label="Total Bookings"
              value={dashboardData.totalBookings}
              description="Total bookings made by users (non-cancelled trips)"
            />

            <DashboardCard
              label="Total Revenue"
              value={dashboardData.totalRevenueFromNonCancelledTrips}
              description="Total revenue from non-cancelled trips"
              showCurrency={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
