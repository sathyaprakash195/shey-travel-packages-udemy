"use client";
import { getDateTimeFormat } from "@/helpers/date-time-formats";
import { IPackage } from "@/interfaces";
import { useRouter } from "next/navigation";
import React from "react";

function PackageCard({ packageData }: { packageData: IPackage }) {
  const router = useRouter();
  return (
    <div
      className="flex flex-col gap-5 border border-gray-300 rounded-xl p-3 cursor-pointer"
      onClick={() => {
        router.push(`/user/packages/${packageData.id}`);
      }}
    >
      <div>
        <h1 className="text-lg font-bold text-gray-800">{packageData.name}</h1>
        <p className="text-xs text-gray-500">
          Start Date & Time : {getDateTimeFormat(packageData.start_date_time)}
        </p>
      </div>
      <img
        className="w-full h-48 object-cover rounded-xl"
        src={packageData.images[0]}
      />
      <p className="text-sm text-gray-600">{packageData.small_description}</p>
    </div>
  );
}

export default PackageCard;
