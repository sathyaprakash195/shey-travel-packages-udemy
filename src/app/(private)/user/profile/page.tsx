"use client";
import PageTitle from "@/components/ui/page-title";
import usersGlobalStore, {
  IUsersGlobalStore,
} from "@/global-store/users-store";
import { getDateTimeFormat } from "@/helpers/date-time-formats";
import React from "react";

function UserProfilePage() {
  const { user } = usersGlobalStore() as IUsersGlobalStore;
  if (!user) {
    return <div>Loading...</div>;
  }
  const renderUserProperty = (label: string, value: string | number) => {
    return (
      <div className="flex flex-col">
        <span className="text-gray-500 text-xs mt-[2px]">{label}</span>
        <span className="font-semibold text-sm">{value}</span>
      </div>
    );
  };
  return (
    <div>
      <PageTitle title="User Profile" />

      <div className="grid grid-cols-3 gap-7 border border-gray-300 p-5 shadow rounded mt-7">
        {renderUserProperty("User ID", user.id)}
        {renderUserProperty("Name", user.name)}
        {renderUserProperty("Email", user.email)}
        {renderUserProperty("Role", user.role)}
        {renderUserProperty("Joined On", getDateTimeFormat(user.created_at))}
      </div>
    </div>
  );
}

export default UserProfilePage;
