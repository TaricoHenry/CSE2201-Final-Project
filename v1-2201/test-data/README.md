# Firestore Test Data

This folder contains a small seed script for the CSE 2201 campus events backend.

The script seeds:

- `events` from `test-data/data.json`
- sample `rsvps`
- sample `eventRequests`

The script uses fixed document IDs, so you can run it again without creating duplicate test records. It updates the same seeded documents each time.

## Requirements

Install the Firebase Functions dependencies first if they are not already installed:

```bash
cd firbase/functions
npm install
cd ../..
```

## Run Against The Firestore Emulator

Start the Firestore emulator in one terminal:

```bash
cd firbase
firebase emulators:start --only firestore
```

Then run the seed script from the project root in another terminal:

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_PROJECT_ID=cse2201-project node test-data/seed-firestore.js
```

## Run Against Real Firestore

Use a Firebase service account key or another Application Default Credentials setup.
Make sure Firestore is already created/enabled in the Firebase console for the
project you are seeding.

Example with a service account key:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/Users/tarico/git/CSE2201-Final-Project/test-data/cse2201-project-firebase-adminsdk-service-acc.json"
export FIREBASE_PROJECT_ID="cse2201-project"
node test-data/seed-firestore.js
```

Do not commit your service account key to Git.

If you see `Firestore returned NOT_FOUND`, the most common causes are:

- Firestore has not been created yet for that Firebase project.
- `FIREBASE_PROJECT_ID` is pointing to the wrong project.
- You meant to use the emulator but did not set `FIRESTORE_EMULATOR_HOST`.

## Edit The Event Data

To change the events that get seeded, edit:

```text
test-data/data.json
```

Each event should include fields like `title`, `category`, `description`, `date`, `time`, `venue`, `organizer`, `contactEmail`, `imageUrl`, and `status`.
