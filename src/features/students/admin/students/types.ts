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

