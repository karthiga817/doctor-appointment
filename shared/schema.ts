import { z } from "zod";

// Users
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  password: z.string(),
  name: z.string(),
  phone: z.string(),
  role: z.enum(['admin', 'doctor', 'patient']),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const insertUserSchema = userSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Doctors
export const doctorSchema = z.object({
  id: z.string(),
  userId: z.string(),
  specialization: z.string(),
  experience: z.number().default(0),
  availability: z.array(z.any()).default([]), // JSONB in Postgres, Array in Firestore
  leaveDays: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const insertDoctorSchema = doctorSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Doctor = z.infer<typeof doctorSchema>;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;

// Patients
export const patientSchema = z.object({
  id: z.string(),
  userId: z.string(),
  dateOfBirth: z.string(), // Date string
  address: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const insertPatientSchema = patientSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Patient = z.infer<typeof patientSchema>;
export type InsertPatient = z.infer<typeof insertPatientSchema>;

// Appointments
export const appointmentSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  doctorId: z.string(),
  date: z.string(), // Date string YYYY-MM-DD
  time: z.string(), // Time string HH:mm
  status: z.enum(['pending', 'confirmed', 'rejected', 'cancelled', 'completed']).default('pending'),
  reason: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const insertAppointmentSchema = appointmentSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Appointment = z.infer<typeof appointmentSchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;

// Prescriptions
export const prescriptionSchema = z.object({
  id: z.string(),
  appointmentId: z.string(),
  patientId: z.string(),
  doctorId: z.string(),
  medications: z.string(),
  instructions: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const insertPrescriptionSchema = prescriptionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Prescription = z.infer<typeof prescriptionSchema>;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
