import { storage } from './server/storage.js';

async function listDocs() {
  try {
    const doctors = await storage.getDoctors();
    console.log("DOCTORS:");
    doctors.forEach(d => {
      console.log(`Doctor: name=${d.user.name}, id=${d.id}, userId=${d.userId}`);
    });

    const apps = await storage.getAppointments();
    console.log("\nAPPOINTMENTS:");
    apps.forEach(a => {
      console.log(`App: id=${a.id}, doctorId=${a.doctorId}, date=${a.date}, time=${a.time}`);
    });
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

listDocs();
