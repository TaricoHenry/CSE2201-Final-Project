const fs = require("fs");
const path = require("path");

// This script uses the firebase-admin package that is already installed for
// the Cloud Functions backend.
function loadFirebaseAdmin() {
  try {
    return require("../firbase/functions/node_modules/firebase-admin");
  } catch (error) {
    return require("firebase-admin");
  }
}

const admin = loadFirebaseAdmin();

// Use the emulator when FIRESTORE_EMULATOR_HOST is set. Otherwise, the script
// will try to connect to the real Firebase project using your local credentials.
const projectId = process.env.FIREBASE_PROJECT_ID ||
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  "cse2201-project";

admin.initializeApp({
  projectId: projectId,
});

const db = admin.firestore();
const serverTimestamp = admin.firestore.FieldValue.serverTimestamp;

// Make simple, readable document IDs so running the script twice updates the
// same test documents instead of creating duplicates.
function makeDocumentId(title, index) {
  const simpleTitle = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 70);

  return `${index + 1}-${simpleTitle}`;
}

function readEventsFromJson() {
  const dataFilePath = path.join(__dirname, "data.json");
  const fileContents = fs.readFileSync(dataFilePath, "utf8");

  return JSON.parse(fileContents);
}

async function seedEvents(batch, events) {
  const eventDocumentIds = [];

  events.forEach((event, index) => {
    const documentId = makeDocumentId(event.title, index);
    const eventRef = db.collection("events").doc(documentId);

    eventDocumentIds.push(documentId);

    batch.set(eventRef, {
      ...event,
      seededAt: serverTimestamp(),
    });
  });

  return eventDocumentIds;
}

function seedRsvps(batch, eventDocumentIds) {
  const sampleRsvps = [
    {
      id: "test-rsvp-1",
      eventId: eventDocumentIds[0],
      fullName: "Asha Persaud",
      studentId: "1034567",
      email: "asha.persaud@student.uog.edu.gy",
      attendanceStatus: "attending",
      programme: "Computer Science",
      comment: "Looking forward to this event.",
    },
    {
      id: "test-rsvp-2",
      eventId: eventDocumentIds[1],
      fullName: "Daniel Singh",
      studentId: "1048901",
      email: "daniel.singh@student.uog.edu.gy",
      attendanceStatus: "maybe",
      programme: "Information Technology",
      comment: "I may attend after class.",
    },
    {
      id: "test-rsvp-3",
      eventId: eventDocumentIds[2],
      fullName: "Maria Johnson",
      studentId: "1023345",
      email: "maria.johnson@student.uog.edu.gy",
      attendanceStatus: "attending",
      programme: "Business Management",
      comment: "",
    },
  ];

  sampleRsvps.forEach((rsvp) => {
    const rsvpRef = db.collection("rsvps").doc(rsvp.id);

    batch.set(rsvpRef, {
      eventId: rsvp.eventId,
      fullName: rsvp.fullName,
      studentId: rsvp.studentId,
      email: rsvp.email,
      attendanceStatus: rsvp.attendanceStatus,
      programme: rsvp.programme,
      comment: rsvp.comment,
      submittedAt: serverTimestamp(),
    });
  });

  return sampleRsvps.length;
}

function seedEventRequests(batch) {
  const sampleEventRequests = [
    {
      id: "test-event-request-1",
      organizerName: "CSE Society",
      organizerEmail: "csesociety@student.uog.edu.gy",
      eventTitle: "CSE Study Jam",
      category: "Academic",
      proposedDate: "2026-07-10",
      proposedTime: "14:00",
      venue: "Computer Science Lab 2",
      description: "A beginner-friendly study session for programming topics.",
      expectedAudience: "40 students",
      posterLink: "",
      status: "pending",
      reviewedAt: null,
    },
    {
      id: "test-event-request-2",
      organizerName: "UG Culture Club",
      organizerEmail: "cultureclub@student.uog.edu.gy",
      eventTitle: "Campus Culture Night",
      category: "Social",
      proposedDate: "2026-08-15",
      proposedTime: "18:00",
      venue: "Student Union Hall",
      description: "A student showcase with food, music, and performances.",
      expectedAudience: "120 students",
      posterLink: "https://example.com/culture-night-poster.png",
      status: "pending",
      reviewedAt: null,
    },
  ];

  sampleEventRequests.forEach((eventRequest) => {
    const eventRequestRef = db
        .collection("eventRequests")
        .doc(eventRequest.id);

    batch.set(eventRequestRef, {
      organizerName: eventRequest.organizerName,
      organizerEmail: eventRequest.organizerEmail,
      eventTitle: eventRequest.eventTitle,
      category: eventRequest.category,
      proposedDate: eventRequest.proposedDate,
      proposedTime: eventRequest.proposedTime,
      venue: eventRequest.venue,
      description: eventRequest.description,
      expectedAudience: eventRequest.expectedAudience,
      posterLink: eventRequest.posterLink,
      status: eventRequest.status,
      submittedAt: serverTimestamp(),
      reviewedAt: eventRequest.reviewedAt,
    });
  });

  return sampleEventRequests.length;
}

async function seedFirestore() {
  const events = readEventsFromJson();
  const batch = db.batch();

  const eventDocumentIds = await seedEvents(batch, events);
  const rsvpCount = seedRsvps(batch, eventDocumentIds);
  const eventRequestCount = seedEventRequests(batch);

  await batch.commit();

  console.log("Firestore test data seeded successfully.");
  console.log(`Project ID: ${projectId}`);

  if (process.env.FIRESTORE_EMULATOR_HOST) {
    console.log(`Firestore emulator: ${process.env.FIRESTORE_EMULATOR_HOST}`);
  } else {
    console.log("Firestore emulator: not set, used live Firestore credentials");
  }

  console.log(`Events seeded: ${events.length}`);
  console.log(`RSVPs seeded: ${rsvpCount}`);
  console.log(`Event requests seeded: ${eventRequestCount}`);
}

seedFirestore()
    .then(async () => {
      await admin.app().delete();
    })
    .catch(async (error) => {
      console.error("Error seeding Firestore test data:", error);

      if (error.code === 5) {
        console.error("");
        console.error("Firestore returned NOT_FOUND.");
        console.error("Please check these items:");
        console.error("- Firestore is created/enabled for this Firebase project.");
        console.error(`- FIREBASE_PROJECT_ID is correct. Current: ${projectId}`);
        console.error("- If using the emulator, FIRESTORE_EMULATOR_HOST is set.");
      }

      await admin.app().delete();
      process.exit(1);
    });
