export interface DriverPayload {
  firstName: string;
  lastName: string;
  birthdate: string;
  dni: string;
  email: string;
  phoneNumber: string;
  avatar?: string;
}

export interface DriverView {
  id: string;
  firstName: string;
  lastName: string;
  birthdate: string;
  dni: string;
  email: string;
  phoneNumber: string;
  avatar?: string;
  isActive: boolean;
}
