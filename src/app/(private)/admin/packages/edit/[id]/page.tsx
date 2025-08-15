import PackageForm from "@/components/functional/package-form";
import InfoMessage from "@/components/ui/info-message";
import PageTitle from "@/components/ui/page-title";
import { getPackageById } from "@/server-actions/packages";
import React from "react";

interface EditPackagePageProps {
  params: Promise<{ id: string }>;
}

async function EditPackagePage({ params }: EditPackagePageProps) {
  const { id } = await params;
  const packageResponse = await getPackageById(id);
  if (!packageResponse) {
    return <InfoMessage message="Package not found" />;
  }

  const packageData = packageResponse.data;
  return (
    <div>
      <PageTitle title="Edit Package" />
      <PackageForm formType="edit" packageData={packageData} />
    </div>
  );
}

export default EditPackagePage;
