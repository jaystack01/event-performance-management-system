require("dotenv").config();
const db = require("../config/db");
const bcrypt = require("bcrypt");

async function runMigrations() {
  try {
    // Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin','performer') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create events table
    await db.query(`
      CREATE TABLE IF NOT EXISTS events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        start_datetime DATETIME NOT NULL,
        end_datetime DATETIME NOT NULL,
        max_slots_per_day INT NOT NULL,
        max_slot_duration ENUM('30','60','90') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create bookings table
    await db.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_id INT NOT NULL,
        performer_id INT NOT NULL,
        slot_start DATETIME NOT NULL,
        slot_end DATETIME NOT NULL,
        status ENUM('pending','accepted','rejected') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (performer_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_booking (event_id, slot_start, slot_end)
      );
    `);

    console.log("✅ Database tables created successfully");
  } catch (err) {
    console.error("❌ Error creating tables:", err);
    process.exit(1);
  }
}

async function seedUsers() {
  try {
    // Hash passwords
    const adminPassword = await bcrypt.hash("admin123", 10);
    const performer1Password = await bcrypt.hash("performer1", 10);
    const performer2Password = await bcrypt.hash("performer2", 10);

    const users = [
      {
        name: "Admin User",
        email: "admin@example.com",
        password: adminPassword,
        role: "admin",
      },
      {
        name: "Performer One",
        email: "performer1@example.com",
        password: performer1Password,
        role: "performer",
      },
      {
        name: "Performer Two",
        email: "performer2@example.com",
        password: performer2Password,
        role: "performer",
      },
    ];

    for (const user of users) {
      await db.query(
        "INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, NOW())",
        [user.name, user.email, user.password, user.role],
      );
    }

    console.log("✅ Users seeded successfully");
    users.forEach((u) =>
      console.log(`- ${u.name} | ${u.email} | Role: ${u.role}`),
    );
  } catch (err) {
    console.error("❌ Error seeding users:", err);
    process.exit(1);
  }
}

async function main() {
  await runMigrations();
  await seedUsers();
  process.exit(0);
}

main();
