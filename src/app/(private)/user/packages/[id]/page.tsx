"use client";
import { Button } from "@/components/ui/button";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import Spinner from "@/components/ui/spinner";
import packagesGlobalStore, {
  IPackagesGlobalStore,
} from "@/global-store/packages-store";
import { getDateTimeFormat } from "@/helpers/date-time-formats";
import { IPackage } from "@/interfaces";
import { getPackageById } from "@/server-actions/packages";
import { useParams, useRouter } from "next/navigation";
import React from "react";

function PackageInfoPage() {
  const params = useParams();
  const [packageData, setPackageData] = React.useState<IPackage | null>(null);
  const packageId = params.id as string;
  const [loading, setLoading] = React.useState(true);
  const router = useRouter();
  const { setSelectedPackage } = packagesGlobalStore() as IPackagesGlobalStore;

  const fetchPackageData = async () => {
    setLoading(true);
    const response = await getPackageById(packageId);
    if (response.success) {
      setPackageData(response.data);
    } else {
      setPackageData(null);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    if (packageId) {
      fetchPackageData();
    }
  }, [packageId]);

  const renderPackageProperty = (label: string, value: any) => {
    return (
      <div className="flex flex-col gap-1">
        <span className="text-xs text-gray-600">{label}</span>
        <span className="font-semibold text-sm">{value}</span>
      </div>
    );
  };

  if (loading) {
    return <Spinner />;
  }

  if (!loading && !packageData) {
    return <InfoMessage message="Package not found" />;
  }

  if (packageData) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex justify-between gap-5 items-center">
          <PageTitle title={packageData.name} />
          <Button
            onClick={() => {
              setSelectedPackage(packageData);
              router.push(`/user/packages/${packageId}/book`);
            }}
            disabled={(packageData.capacity - packageData.booked_tickets_count || 0) <= 0}
          >
            Book package
          </Button>
        </div>

        <hr className="border-gray-300 mb-5" />

        <div className="grid grid-cols-3 gap-7">
          {renderPackageProperty("Package Id", packageData.id)}
          {renderPackageProperty(
            "Start date & time",
            getDateTimeFormat(packageData.start_date_time)
          )}

          {renderPackageProperty(
            "End date & time",
            getDateTimeFormat(packageData.end_date_time)
          )}

          {renderPackageProperty("Capacity", packageData.capacity)}

          {renderPackageProperty("Duration", packageData.duration)}

          {renderPackageProperty(
            "Price per member",
            `$${packageData.price_per_member}`
          )}

          {renderPackageProperty("Guide name", packageData.guide_name)}

          {renderPackageProperty(
            "Guide mobile number",
            packageData.guide_mobile_number
          )}

          {renderPackageProperty(
            "Available Slots",
            packageData.capacity - packageData.booked_tickets_count
          )}
        </div>

        <hr className="border-gray-300 my-5" />

        <div className="p-5 border border-gray-300 rounded">
          <p
            className="text-sm mce-content-body"
            dangerouslySetInnerHTML={{ __html: packageData.full_description }}
          ></p>
        </div>

        <hr className="border-gray-300 my-5" />

        <div className="grid grid-cols-3 gap-10 h-max">
          {packageData.images.map((image, index) => (
            <img
              src={image}
              alt={`Package Image ${index + 1}`}
              className="object-contain max-h-96 rounded-2xl"
              key={index}
            />
          ))}
        </div>
      </div>
    );
  }

  return <InfoMessage message="An unexpected error occurred" />;
}

export default PackageInfoPage;
