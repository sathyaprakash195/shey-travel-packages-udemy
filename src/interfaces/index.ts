export interface IUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  created_at: Date;
  updated_at: Date;
}

export interface IServerActionResponse {
  success: boolean;
  message: string;
  data?: any | null;
}

export interface IPackage {
  booked_tickets_count: number;
  id: string;
  created_at: string;
  updated_at: string;

  name: string;
  small_description: string;
  full_description: string;
  start_date_time: string;
  end_date_time: string;
  capacity: number;
  duration: string;
  price_per_member: number;
  guide_name: string;
  guide_mobile_number: string;
  images: string[];
  is_active: boolean;
  status: string;
}


export interface IBooking {
  id : string;
  user_id: string;
  package_id: string;
  total_members : number;
  total_price: number;
  payment_id : string;
  status : string;
  created_at: string;
  updated_at: string;


  // run time data
  members : IBookingMember[];
  packageData ?: IPackage;
  userData ?: IUser;
  booking_members ?: IBookingMember[];
}


export interface IBookingMember {
  id: string;
  booking_id: string;
  name: string;
  email: string;
  mobile_number: string;
  created_at: string;
  updated_at: string;

  // run time data
  packageData ?: IPackage;
  bookingData ?: IBooking;
}