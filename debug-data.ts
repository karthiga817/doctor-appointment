import { storage } from './server/storage.js';

async function listDocs() {
  try {
    const doctors = await storage.getDoctors();
    console.log("DOCTORS:");
    console.log(JSON.stringify(doctors, null, 2));

    const apps = await storage.getAppointments();
    console.log("APPOINTMENTS:");
    console.log(JSON.stringify(apps, null, 2));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

listDocs();
