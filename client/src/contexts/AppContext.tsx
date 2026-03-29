import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '../lib/api';
import { useAuth } from './AuthContext';
import { useWebSocket } from '../lib/websocket';

interface Doctor {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: number;
  availability: any[];
  leaveDays: string[];
  isActive: boolean;
  createdAt: string;
}

interface Patient {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  doctorSpecialization: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  reason: string;
  createdAt: string;
}

interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  medications: string;
  instructions: string;
  symptoms?: string;
  createdAt: string;
}

interface AppContextType {
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  loading: boolean;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'patientName' | 'doctorName' | 'doctorSpecialization'>) => Promise<boolean>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<boolean>;
  addPrescription: (prescription: Omit<Prescription, 'id' | 'createdAt' | 'patientName' | 'doctorName'>) => Promise<boolean>;
  updateDoctorAvailability: (doctorId: string, availability: any, leaveDays: string[]) => Promise<boolean>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { lastMessage } = useWebSocket();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      refreshData();
    } else {
      setDoctors([]);
      setPatients([]);
      setAppointments([]);
      setPrescriptions([]);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (lastMessage && (
      lastMessage.type === 'appointment_created' || 
      lastMessage.type === 'appointment_updated' ||
      lastMessage.type === 'prescription_created' ||
      lastMessage.type === 'prescription_updated'
    )) {
      refreshData();
    }
  }, [lastMessage]);

  const refreshData = async () => {
    setLoading(true);
    try {
      // Fetch users first to populate names
      await Promise.all([
        fetchDoctors(),
        fetchPatients()
      ]);
      // Then fetch data that depends on users
      await Promise.all([
        fetchAppointments(),
        fetchPrescriptions()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const data = await apiClient.getDoctors();

      const doctorsData = data?.map(doc => ({
        id: doc.id,
        userId: doc.userId,
        name: doc.user?.name || 'Unknown Doctor',
        email: doc.user?.email || 'N/A',
        phone: doc.user?.phone || 'N/A',
        specialization: doc.specialization,
        experience: doc.experience,
        availability: doc.availability || [],
        leaveDays: doc.leaveDays || [],
        isActive: doc.isActive,
        createdAt: doc.createdAt
      })) || [];

      setDoctors(doctorsData);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchPatients = async () => {
    try {
      console.log('[AppContext] Fetching patients...');
      const data = await apiClient.getPatients();
      console.log('[AppContext] Received patients data:', data);

      const patientsData = data?.map(pat => ({
        id: pat.id,
        userId: pat.userId,
        name: pat.user?.name || 'Unknown',
        email: pat.user?.email || 'Unknown',
        phone: pat.user?.phone || 'Unknown',
        createdAt: pat.createdAt
      })) || [];

      console.log('[AppContext] Mapped patients:', patientsData.length, patientsData);
      setPatients(patientsData);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setPatients([]);
    }
  };

  const fetchAppointments = async () => {
    try {
      const data = await apiClient.getAppointments();

      const appointmentsData = data?.map(apt => {
        // Robust lookup checking both ID and userId to handle potential mismatches
        const doctor = doctors.find(d => d.id === apt.doctorId || d.userId === apt.doctorId);
        const patient = patients.find(p => p.id === apt.patientId || p.userId === apt.patientId);

        return {
          id: apt.id,
          patientId: apt.patientId,
          doctorId: apt.doctorId,
          patientName: patient?.name || 'Unknown Patient',
          doctorName: doctor?.name || 'Unknown Doctor',
          doctorSpecialization: doctor?.specialization || 'General',
          date: apt.date,
          time: apt.time,
          status: apt.status,
          reason: apt.reason,
          createdAt: apt.createdAt
        };
      }) || [];

      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const data = await apiClient.getPrescriptions();
      // We need appointments to get symptoms (reason)
      const appointmentsData = await apiClient.getAppointments();

      const prescriptionsData = data?.map(presc => {
        const doctor = doctors.find(d => d.id === presc.doctorId || d.userId === presc.doctorId);
        const patient = patients.find(p => p.id === presc.patientId || p.userId === presc.patientId);
        const appointment = appointmentsData?.find(a => a.id === presc.appointmentId);

        return {
          id: presc.id,
          appointmentId: presc.appointmentId,
          patientId: presc.patientId,
          doctorId: presc.doctorId,
          patientName: patient?.name || 'Unknown Patient',
          doctorName: doctor?.name || 'Unknown Doctor',
          medications: presc.medications,
          instructions: presc.instructions,
          symptoms: appointment?.reason || '',
          createdAt: presc.createdAt
        };
      }) || [];

      setPrescriptions(prescriptionsData);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    }
  };

  const addAppointment = async (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'patientName' | 'doctorName' | 'doctorSpecialization'>): Promise<boolean> => {
    try {
      await apiClient.createAppointment({
        patientId: appointmentData.patientId,
        doctorId: appointmentData.doctorId,
        date: appointmentData.date,
        time: appointmentData.time,
        status: appointmentData.status,
        reason: appointmentData.reason
      });

      await fetchAppointments();
      return true;
    } catch (error) {
      console.error('Error adding appointment:', error);
      return false;
    }
  };

  const updateAppointment = async (id: string, updates: Partial<Appointment>): Promise<boolean> => {
    try {
      const updateData: any = {};
      if (updates.status) updateData.status = updates.status;
      if (updates.date) updateData.date = updates.date;
      if (updates.time) updateData.time = updates.time;
      if (updates.reason) updateData.reason = updates.reason;

      await apiClient.updateAppointment(id, updateData);

      await fetchAppointments();
      return true;
    } catch (error) {
      console.error('Error updating appointment:', error);
      return false;
    }
  };

  const addPrescription = async (prescriptionData: Omit<Prescription, 'id' | 'createdAt' | 'patientName' | 'doctorName'>): Promise<boolean> => {
    try {
      await apiClient.createPrescription({
        appointmentId: prescriptionData.appointmentId,
        patientId: prescriptionData.patientId,
        doctorId: prescriptionData.doctorId,
        medications: prescriptionData.medications,
        instructions: prescriptionData.instructions
      });

      await fetchPrescriptions();
      return true;
    } catch (error) {
      console.error('Error adding prescription:', error);
      return false;
    }
  };

  const updateDoctorAvailability = async (doctorId: string, availability: any, leaveDays: string[]): Promise<boolean> => {
    try {
      await apiClient.updateDoctorAvailability(doctorId, availability, leaveDays);

      await fetchDoctors();
      return true;
    } catch (error) {
      console.error('Error updating doctor availability:', error);
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      doctors,
      patients,
      appointments,
      prescriptions,
      loading,
      addAppointment,
      updateAppointment,
      addPrescription,
      updateDoctorAvailability,
      refreshData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};