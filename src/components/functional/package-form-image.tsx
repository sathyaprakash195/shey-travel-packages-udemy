import React from "react";

interface PackageFormImageProps {
  image: string;
  index: number;
  handleDelete: (index: number) => void;
}

function PackageFormImage({
  image,
  index,
  handleDelete,
}: PackageFormImageProps) {
  return (
    <div key={index} className="flex flex-col items-center border p-2 rounded">
      <img
        src={image}
        alt={`Selected ${index}`}
        className="w-20 h-20 object-cover rounded-md"
      />
      <h1
        className="text-sm cursor-pointer underline mt-2"
        onClick={() => handleDelete(index)}
      >
        Delete
      </h1>
    </div>
  );
}

export default PackageFormImage;
