export interface StudentInfo {
  id: string;
  name: string;
  email: string;
  username?: string;
  avatar?: string | null;
  phone: string | null;
  classId: string;
  className: string;
  rollNumber: string;
  gender: string;
  status?: string;
  dateOfBirth: string | null;
  admissionNo?: string | null;
  admissionDate?: string | null;
  title?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  motherTongue?: string | null;
  peNumber?: string | null;
  abcId?: string | null;
  apaarId?: string | null;
  isRte?: boolean;
  createdAt?: string | null;
  bloodGroup?: string | null;
  maritalStatus?: string | null;
  nationality?: string | null;
  religion?: string | null;
  category?: string | null;
  alternatePhone?: string | null;
  aadhaarNumber?: string | null;
  academicYear?: string | null;
  emergencyContact?: string | null;
  address?: string | null;
  house?: string | null;
  parentName?: string;
  parentPhone?: string | null;
  parentEmail?: string | null;
  transport?: {
    id: string;
    routeId: string;
    pickupPoint: string | null;
    status: string;
    startDate: string;
  } | null;
  siblings?: {
    id: string;
    name: string;
    className: string;
  }[];
}

export interface ClassInfo {
  id: string;
  name: string;
  section: string;
  grade: string;
}

export interface StudentFormData {
  name: string;
  title?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  username?: string;
  phone: string;
  alternatePhone?: string;
  address?: string;
  rollNumber: string;
  admissionNo?: string;
  admissionDate?: string;
  academicYear?: string;
  classId: string;
  gender: string;
  status?: string;
  dateOfBirth: string;
  bloodGroup?: string;
  category?: string;
  religion?: string;
  nationality?: string;
  motherTongue?: string;
  aadhaarNumber?: string;
  peNumber?: string;
  abcId?: string;
  apaarId?: string;
  isRte?: boolean;
  house?: string;
  avatar?: string;
  password?: string;
  transportEnabled?: boolean;
  routeId?: string;
  pickupPoint?: string;
  newPickupPointFee?: number;
}
