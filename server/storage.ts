import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import {
  type User, type Doctor, type Patient, type Appointment, type Prescription,
  type InsertUser, type InsertDoctor, type InsertPatient, type InsertAppointment, type InsertPrescription
} from "@shared/schema";
import fs from 'fs';
import path from 'path';

// Initialize Firebase
if (getApps().length === 0) {
  const serviceAccountPath = path.join(process.cwd(), 'service-account.json');
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    initializeApp({
      credential: cert(serviceAccount)
    });
    console.log("Firebase initialized with service-account.json file");
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
    try {
      const decodedKey = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
      const serviceAccount = JSON.parse(decodedKey);
      initializeApp({
        credential: cert(serviceAccount)
      });
      console.log("Firebase initialized with FIREBASE_SERVICE_ACCOUNT_BASE64 env variable");
    } catch (error) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_BASE64", error);
      initializeApp();
    }
  } else {
    console.warn("Warning: service-account.json and FIREBASE_SERVICE_ACCOUNT_BASE64 not found. Firestore may not work without credentials.");
    // Fallback to default credentials (e.g. GOOGLE_APPLICATION_CREDENTIALS env var)
    initializeApp();
  }
}

const db = getFirestore();

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Doctor operations
  getDoctors(): Promise<(Doctor & { user: User })[]>;
  getDoctor(userId: string): Promise<(Doctor & { user: User }) | undefined>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  updateDoctor(userId: string, updates: Partial<Doctor>): Promise<Doctor | undefined>;
  deleteDoctor(userId: string): Promise<boolean>;

  // Patient operations
  getPatients(): Promise<(Patient & { user: User })[]>;
  getPatient(userId: string): Promise<(Patient & { user: User }) | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(userId: string, updates: Partial<Patient>): Promise<Patient | undefined>;

  // Appointment operations
  getAppointments(): Promise<Appointment[]>;
  getAppointmentsByPatient(patientId: string): Promise<Appointment[]>;
  getAppointmentsByDoctor(doctorId: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, updates: Partial<Appointment>): Promise<Appointment | undefined>;

  // Prescription operations
  getPrescriptions(): Promise<Prescription[]>;
  getPrescriptionsByPatient(patientId: string): Promise<Prescription[]>;
  getPrescriptionsByDoctor(doctorId: string): Promise<Prescription[]>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  updatePrescription(id: string, updates: Partial<Prescription>): Promise<Prescription | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const doc = await db.collection('users').doc(id).get();
    return doc.exists ? (doc.data() as User) : undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const snapshot = await db.collection('users').where('email', '==', email).limit(1).get();
    if (snapshot.empty) return undefined;
    return snapshot.docs[0].data() as User;
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = db.collection('users').doc().id; // Generate ID
    const newUser: User = {
      ...user,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('users').doc(id).set(newUser);
    return newUser;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const docRef = db.collection('users').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return undefined;

    const updatedUser = { ...doc.data(), ...updates, updatedAt: new Date() } as User;
    await docRef.set(updatedUser);
    return updatedUser;
  }

  // Doctor operations
  async getDoctors(): Promise<(Doctor & { user: User })[]> {
    const snapshot = await db.collection('doctors').get();
    const doctors = snapshot.docs.map(doc => doc.data() as Doctor);

    const results: (Doctor & { user: User })[] = [];
    for (const doctor of doctors) {
      const user = await this.getUser(doctor.userId);
      if (user) {
        results.push({ ...doctor, user });
      }
    }
    return results;
  }

  async getDoctor(userId: string): Promise<(Doctor & { user: User }) | undefined> {
    const snapshot = await db.collection('doctors').where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return undefined;

    const doctor = snapshot.docs[0].data() as Doctor;
    const user = await this.getUser(userId);

    if (!user) return undefined;
    return { ...doctor, user };
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    const id = db.collection('doctors').doc().id;
    const newDoctor: Doctor = {
      ...doctor,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      availability: doctor.availability || [],
      leaveDays: doctor.leaveDays || [],
      isActive: doctor.isActive ?? true,
      experience: doctor.experience ?? 0
    };
    await db.collection('doctors').doc(id).set(newDoctor);
    return newDoctor;
  }

  async updateDoctor(userId: string, updates: Partial<Doctor>): Promise<Doctor | undefined> {
    const snapshot = await db.collection('doctors').where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return undefined;

    const docRef = snapshot.docs[0].ref;
    const currentData = snapshot.docs[0].data() as Doctor;
    const updatedDoctor = { ...currentData, ...updates, updatedAt: new Date() };

    await docRef.set(updatedDoctor);
    return updatedDoctor;
  }

  async deleteDoctor(userId: string): Promise<boolean> {
    const snapshot = await db.collection('doctors').where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return false;

    await snapshot.docs[0].ref.delete();
    // Also delete the associated user account
    await db.collection('users').doc(userId).delete();
    return true;
  }

  // Patient operations
  async getPatients(): Promise<(Patient & { user: User })[]> {
    // Fetch all users and filter in memory to avoid index/query issues
    console.log('[DEBUG] Fetching all users to filter for patients...');
    const snapshot = await db.collection('users').get();

    const allUsers = snapshot.docs.map(doc => doc.data() as User);
    console.log('[DEBUG] Total users found:', allUsers.length);

    const users = allUsers.filter(user => {
      const isPatient = user.role === 'patient' || user.role === 'Patient'; // Handle potential casing issues
      console.log(`[DEBUG] Checking user ${user.email} (${user.role}): ${isPatient ? 'MATCH' : 'SKIP'}`);
      return isPatient;
    });

    console.log('[DEBUG] Found', users.length, 'patient users after filtering');

    const results: (Patient & { user: User })[] = users.map(user => ({
      id: user.id, // Use user.id as patient.id to match frontend logic
      userId: user.id,
      dateOfBirth: "",
      address: "",
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      user: user
    }));

    return results;
  }

  async getPatient(userId: string): Promise<(Patient & { user: User }) | undefined> {
    const snapshot = await db.collection('patients').where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return undefined;

    const patient = snapshot.docs[0].data() as Patient;
    const user = await this.getUser(userId);

    if (!user) return undefined;
    return { ...patient, user };
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const id = db.collection('patients').doc().id;
    const newPatient: Patient = {
      ...patient,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('patients').doc(id).set(newPatient);
    return newPatient;
  }

  async updatePatient(userId: string, updates: Partial<Patient>): Promise<Patient | undefined> {
    const snapshot = await db.collection('patients').where('userId', '==', userId).limit(1).get();
    if (snapshot.empty) return undefined;

    const docRef = snapshot.docs[0].ref;
    const currentData = snapshot.docs[0].data() as Patient;
    const updatedPatient = { ...currentData, ...updates, updatedAt: new Date() };

    await docRef.set(updatedPatient);
    return updatedPatient;
  }

  // Appointment operations
  async getAppointments(): Promise<Appointment[]> {
    const snapshot = await db.collection('appointments').get();
    return snapshot.docs.map(doc => doc.data() as Appointment);
  }

  async getAppointmentsByPatient(patientId: string): Promise<Appointment[]> {
    const snapshot = await db.collection('appointments').where('patientId', '==', patientId).get();
    return snapshot.docs.map(doc => doc.data() as Appointment);
  }

  async getAppointmentsByDoctor(doctorId: string): Promise<Appointment[]> {
    const snapshot = await db.collection('appointments').where('doctorId', '==', doctorId).get();
    return snapshot.docs.map(doc => doc.data() as Appointment);
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const id = db.collection('appointments').doc().id;
    const newAppointment: Appointment = {
      ...appointment,
      id,
      status: appointment.status || 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('appointments').doc(id).set(newAppointment);
    return newAppointment;
  }

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<Appointment | undefined> {
    const docRef = db.collection('appointments').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return undefined;

    const updatedAppointment = { ...doc.data(), ...updates, updatedAt: new Date() } as Appointment;
    await docRef.set(updatedAppointment);
    return updatedAppointment;
  }

  // Prescription operations
  async getPrescriptions(): Promise<Prescription[]> {
    const snapshot = await db.collection('prescriptions').get();
    return snapshot.docs.map(doc => doc.data() as Prescription);
  }

  async getPrescriptionsByPatient(patientId: string): Promise<Prescription[]> {
    const snapshot = await db.collection('prescriptions').where('patientId', '==', patientId).get();
    return snapshot.docs.map(doc => doc.data() as Prescription);
  }

  async getPrescriptionsByDoctor(doctorId: string): Promise<Prescription[]> {
    const snapshot = await db.collection('prescriptions').where('doctorId', '==', doctorId).get();
    return snapshot.docs.map(doc => doc.data() as Prescription);
  }

  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const id = db.collection('prescriptions').doc().id;
    const newPrescription: Prescription = {
      ...prescription,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('prescriptions').doc(id).set(newPrescription);
    return newPrescription;
  }

  async updatePrescription(id: string, updates: Partial<Prescription>): Promise<Prescription | undefined> {
    const docRef = db.collection('prescriptions').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return undefined;

    const updatedPrescription = { ...doc.data(), ...updates, updatedAt: new Date() } as Prescription;
    await docRef.set(updatedPrescription);
    return updatedPrescription;
  }
}

export const storage = new DatabaseStorage();
