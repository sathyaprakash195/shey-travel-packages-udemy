import PackageCard from "@/components/functional/package-card";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import { IPackage } from "@/interfaces";
import { getActivePackages, getAllPackages } from "@/server-actions/packages";
import React from "react";

async function UserPackagesPage() {
  const packagesResponse = await getActivePackages();
  if (
    !packagesResponse.success ||
    !packagesResponse.data ||
    packagesResponse.data.length === 0
  ) {
    return <InfoMessage message="Something went wrong , please try again" />;
  }

  const packages = packagesResponse.data;

  return (
    <div>
      <PageTitle title="All Packages" />

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mt-5">
        {packages.map((pkg: IPackage) => (
          <PackageCard key={pkg.id} packageData={pkg} />
        ))}
      </div>
    </div>
  );
}

export default UserPackagesPage;
