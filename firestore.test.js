const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const CUSTOMER_ALICE = "alice_123";
const CUSTOMER_BOB = "bob_456";
const ADMIN_UID = "admin_owner_001";
const ADMIN_EMAIL = "vs3916035@gmail.com";

const [emulatorHost, emulatorPortStr] = (
  process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085"
).split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function adminContext() {
  return testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  });
}

function spoofedAdminContext() {
  return testEnv.authenticatedContext("spoof_uid", {
    email: ADMIN_EMAIL,
    email_verified: false,
  });
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users cannot read or write any collection", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("menu_items").get());
  await assertFails(unauthDb.collection("restaurant_profile").doc("main").get());
  await assertFails(unauthDb.collection("orders").where("userId", "==", CUSTOMER_ALICE).get());
  await assertFails(unauthDb.collection("users").doc(CUSTOMER_ALICE).get());
});

test("Email spoofing with unverified admin email is rejected", async () => {
  const spoofDb = spoofedAdminContext().firestore();
  const now = new Date(Date.now() - 1000);
  await assertFails(
    spoofDb.collection("menu_items").doc("item_1").set({
      name: "Saffron Khari",
      hindiName: "केसर खारी",
      category: "Artisanal Bakery",
      description: "Crisp puff pastry",
      price: 120,
      imageKey: "img_pastry_platter",
      veg: true,
      available: true,
      popular: true,
      prepTimeMinutes: 10,
      spiceLevel: "Mild",
      createdAt: now,
      updatedAt: now,
    })
  );
  await assertFails(spoofDb.collection("staff").get());
});

test("Menu items: admin can CRUD, customer can read but cannot write", async () => {
  const admDb = adminContext().firestore();
  const aliceDb = testEnv.authenticatedContext(CUSTOMER_ALICE).firestore();
  const now = new Date(Date.now() - 2000);

  await assertSucceeds(
    admDb.collection("menu_items").doc("item_khari").set({
      name: "Kesar Butter Khari",
      hindiName: "केसर बटर खारी",
      category: "Artisanal Bakery",
      description: "Flaky saffron butter puff biscuit",
      price: 140,
      imageKey: "img_pastry_platter",
      veg: true,
      available: true,
      popular: true,
      prepTimeMinutes: 10,
      spiceLevel: "Mild",
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertSucceeds(aliceDb.collection("menu_items").get());

  // Customer cannot mutate menu
  await assertFails(
    aliceDb.collection("menu_items").doc("item_khari").update({
      price: 1,
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // @DocumentId `id` key inside payload must be rejected
  await assertFails(
    admDb.collection("menu_items").doc("item_bad").set({
      id: "item_bad",
      name: "Bad Item",
      hindiName: "खराब",
      category: "Artisanal Bakery",
      description: "Should fail",
      price: 50,
      imageKey: "img_pastry_platter",
      veg: true,
      available: true,
      popular: false,
      prepTimeMinutes: 5,
      spiceLevel: "Mild",
      createdAt: now,
      updatedAt: now,
    })
  );
});

test("User profiles: PII isolated to owner and admin; self-escalation of loyaltyPoints blocked", async () => {
  const aliceDb = testEnv.authenticatedContext(CUSTOMER_ALICE).firestore();
  const bobDb = testEnv.authenticatedContext(CUSTOMER_BOB).firestore();
  const admDb = adminContext().firestore();
  const now = new Date(Date.now() - 2000);

  await assertSucceeds(
    aliceDb.collection("users").doc(CUSTOMER_ALICE).set({
      userId: CUSTOMER_ALICE,
      displayName: "Aarav Kumar",
      email: "aarav@example.com",
      phone: "9876543210",
      address: "Station Road, Dumraon",
      loyaltyPoints: 0,
      loyaltyTier: "Bronze",
      totalOrders: 0,
      totalSpent: 0,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Customer cannot self-assign loyalty points on update
  await assertFails(
    aliceDb.collection("users").doc(CUSTOMER_ALICE).update({
      loyaltyPoints: 5000,
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Customer can update allowed profile fields
  await assertSucceeds(
    aliceDb.collection("users").doc(CUSTOMER_ALICE).update({
      phone: "9988776655",
      address: "SH 79, Dumraon",
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Bob cannot read Alice's PII or list /users
  await assertFails(bobDb.collection("users").doc(CUSTOMER_ALICE).get());
  await assertFails(bobDb.collection("users").get());

  // Admin can list users and award loyalty points
  await assertSucceeds(admDb.collection("users").get());
  await assertSucceeds(
    admDb.collection("users").doc(CUSTOMER_ALICE).update({
      loyaltyPoints: 150,
      loyaltyTier: "Silver",
      updatedAt: new Date(Date.now() - 200),
    })
  );
});

test("Orders: scoped queries succeed; unfiltered list & cross-user access fail; future timestamp rejected", async () => {
  const aliceDb = testEnv.authenticatedContext(CUSTOMER_ALICE).firestore();
  const bobDb = testEnv.authenticatedContext(CUSTOMER_BOB).firestore();
  const admDb = adminContext().firestore();
  const now = new Date(Date.now() - 2000);

  const validOrder = {
    userId: CUSTOMER_ALICE,
    customerName: "Aarav Kumar",
    customerPhone: "9876543210",
    deliveryAddress: "SH 79, Dumraon",
    orderType: "Delivery",
    tableNumber: "",
    itemsSummary: "2x Kesar Butter Khari",
    itemsCount: 2,
    lineItems: [{ itemId: "item_khari", name: "Kesar Butter Khari", price: 140, qty: 2 }],
    subtotal: 280,
    taxAmount: 14,
    deliveryFee: 25,
    discountAmount: 0,
    totalAmount: 319,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Placed",
    assignedWaiterName: "",
    notes: "Extra crisp",
    createdAt: now,
    updatedAt: now,
  };

  await assertSucceeds(aliceDb.collection("orders").doc("ord_1").set(validOrder));

  // Future timestamp rejected
  await assertFails(
    aliceDb.collection("orders").doc("ord_future").set({
      ...validOrder,
      createdAt: new Date(Date.now() + 60000),
      updatedAt: new Date(Date.now() + 60000),
    })
  );

  // Scoped customer query succeeds; unfiltered query fails
  await assertSucceeds(
    aliceDb.collection("orders").where("userId", "==", CUSTOMER_ALICE).get()
  );
  await assertFails(aliceDb.collection("orders").get());

  // Bob cannot read Alice's order
  await assertFails(bobDb.collection("orders").doc("ord_1").get());

  // Admin can list all orders and update status/waiter/payment
  await assertSucceeds(admDb.collection("orders").get());
  await assertSucceeds(
    admDb.collection("orders").doc("ord_1").update({
      status: "Preparing",
      assignedWaiterName: "Ramesh Yadav",
      updatedAt: new Date(Date.now() - 500),
    })
  );
});

test("Reservations & Staff & Menu Versions enforce role and ownership bounds", async () => {
  const aliceDb = testEnv.authenticatedContext(CUSTOMER_ALICE).firestore();
  const admDb = adminContext().firestore();
  const now = new Date(Date.now() - 2000);

  await assertSucceeds(
    aliceDb.collection("reservations").doc("res_1").set({
      userId: CUSTOMER_ALICE,
      guestName: "Aarav Kumar",
      guestPhone: "9876543210",
      guestCount: 4,
      reservationDate: "2026-11-29",
      timeSlot: "7:30 PM",
      seatingPreference: "Family Booth",
      specialRequest: "Birthday cake setup",
      tableAssigned: "",
      status: "Requested",
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertSucceeds(
    aliceDb.collection("reservations").where("userId", "==", CUSTOMER_ALICE).get()
  );
  await assertFails(aliceDb.collection("reservations").get());

  // Staff is admin-only
  await assertFails(aliceDb.collection("staff").get());
  await assertSucceeds(
    admDb.collection("staff").doc("staff_1").set({
      name: "Ramesh Yadav",
      role: "Waiter",
      phone: "9123456789",
      shift: "Evening",
      assignedTables: "T1, T2, T3",
      active: true,
      salaryMonthly: 15000,
      joinedDate: "2025-04-10",
      createdAt: now,
      updatedAt: now,
    })
  );
});
