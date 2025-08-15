"use client";
import { Button } from "@/components/ui/button";
import PageTitle from "@/components/ui/page-title";
import { IPackage } from "@/interfaces";
import { deletePackage, getAllPackages } from "@/server-actions/packages";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { getDateTimeFormat } from "@/helpers/date-time-formats";
import { Edit2, Trash2 } from "lucide-react";
import Spinner from "@/components/ui/spinner";
import InfoMessage from "@/components/ui/info-message";
import toast from "react-hot-toast";

function AdminPackagesList() {
  const [loading, setLoading] = React.useState(true);
  const [packages, setPackages] = React.useState<IPackage[]>([]);
  const router = useRouter();

  const fetchPackages = async () => {
    setLoading(true);
    const response = await getAllPackages();
    if (response.success) {
      setPackages(response.data);
    } else {
      setPackages([]);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    const response = await deletePackage(id);
    if (response.success) {
      setPackages((prev) => prev.filter((pkg) => pkg.id !== id));
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const columns = [
    "Id",
    "Name",
    "Package Start Date & Time",
    "Package End Date & Time",
    "Package Price",
    "Created At",
    "Actions",
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <PageTitle title="Packages" />
        <Button>
          <Link href="/admin/packages/add">Add package</Link>
        </Button>
      </div>

      {loading && <Spinner />}

      {!loading && packages.length === 0 && (
        <InfoMessage message="No packages found. Please add a package." />
      )}

      {!loading && packages.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
              {columns.map((column) => (
                <TableHead className="font-bold text-gray-800" key={column}>
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {packages.map((packageData: IPackage) => (
              <TableRow key={packageData.id}>
                <TableCell>{packageData.id}</TableCell>
                <TableCell>{packageData.name}</TableCell>
                <TableCell>
                  {getDateTimeFormat(packageData.start_date_time)}
                </TableCell>
                <TableCell>
                  {getDateTimeFormat(packageData.end_date_time)}
                </TableCell>
                <TableCell>
                  ${packageData.price_per_member.toFixed(2)}
                </TableCell>
                <TableCell>
                  {getDateTimeFormat(packageData.created_at)}
                </TableCell>

                <TableCell>
                  <div className="flex gap-5 p-3">
                    <Button
                      size={"icon"}
                      variant={"outline"}
                      onClick={() =>
                        router.push(`/admin/packages/edit/${packageData.id}`)
                      }
                    >
                      <Edit2 size={14} />
                    </Button>

                    <Button
                      size={"icon"}
                      variant={"outline"}
                      onClick={() => handleDelete(packageData.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default AdminPackagesList;
