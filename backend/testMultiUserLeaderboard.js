/**
 * Test Script untuk Verifikasi Multi-User Leaderboard
 *
 * Script ini akan:
 * 1. Create multiple test users
 * 2. Simulate different XP levels
 * 3. Test leaderboard rankings
 * 4. Verify data accuracy
 *
 * Usage: node testMultiUserLeaderboard.js
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./modules/user-personalization/models/User.js";
import { config } from "./config/environment.js";

const TEST_USERS = [
  {
    email: "player1@test.com",
    username: "ProGamer_1",
    password: "test123",
    totalXP: 5000,
    level: 5,
    streak: 10,
    completedMissionsCount: 25,
  },
  {
    email: "player2@test.com",
    username: "SkillMaster_2",
    password: "test123",
    totalXP: 3500,
    level: 4,
    streak: 7,
    completedMissionsCount: 18,
  },
  {
    email: "player3@test.com",
    username: "QuestHero_3",
    password: "test123",
    totalXP: 7200,
    level: 7,
    streak: 15,
    completedMissionsCount: 35,
  },
  {
    email: "player4@test.com",
    username: "CodeNinja_4",
    password: "test123",
    totalXP: 2100,
    level: 3,
    streak: 4,
    completedMissionsCount: 12,
  },
  {
    email: "player5@test.com",
    username: "LearnKing_5",
    password: "test123",
    totalXP: 9800,
    level: 10,
    streak: 20,
    completedMissionsCount: 50,
  },
];

async function createTestUsers() {
  try {
    console.log("🚀 Starting Multi-User Test...\n");

    // Connect to database
    await mongoose.connect(config.mongoUri);
    console.log("✅ Connected to MongoDB\n");

    // Clear existing test users
    await User.deleteMany({ email: { $in: TEST_USERS.map((u) => u.email) } });
    console.log("🧹 Cleared existing test users\n");

    // Create test users
    console.log("👥 Creating test users...");
    for (const userData of TEST_USERS) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      const user = await User.create({
        email: userData.email,
        username: userData.username,
        password: hashedPassword,
        totalXP: userData.totalXP,
        level: userData.level,
        streak: userData.streak,
        completedMissionsCount: userData.completedMissionsCount,
        hasCompletedOnboarding: true,
        character: {
          body: "warrior",
          hair: "short",
          skinColor: "#F5D0A9",
          clothes: "armor",
        },
      });

      console.log(
        `✅ Created: ${user.username} (Level ${user.level}, ${user.totalXP} XP)`
      );
    }

    console.log("\n📊 Testing Leaderboard Queries...\n");

    // Test 1: Get top users by XP
    console.log("Test 1: Top 5 Users by Total XP");
    const topByXP = await User.find({ hasCompletedOnboarding: true })
      .select("username totalXP level")
      .sort({ totalXP: -1 })
      .limit(5)
      .lean();

    topByXP.forEach((user, index) => {
      console.log(
        `  ${index + 1}. ${user.username} - ${user.totalXP} XP (Level ${
          user.level
        })`
      );
    });

    // Test 2: Get top users by Level
    console.log("\nTest 2: Top 5 Users by Level");
    const topByLevel = await User.find({ hasCompletedOnboarding: true })
      .select("username totalXP level")
      .sort({ level: -1 })
      .limit(5)
      .lean();

    topByLevel.forEach((user, index) => {
      console.log(
        `  ${index + 1}. ${user.username} - Level ${user.level} (${
          user.totalXP
        } XP)`
      );
    });

    // Test 3: Get users by Streak
    console.log("\nTest 3: Top 5 Users by Streak");
    const topByStreak = await User.find({ hasCompletedOnboarding: true })
      .select("username streak level")
      .sort({ streak: -1 })
      .limit(5)
      .lean();

    topByStreak.forEach((user, index) => {
      console.log(
        `  ${index + 1}. ${user.username} - ${user.streak} days streak (Level ${
          user.level
        })`
      );
    });

    // Test 4: Calculate rank for specific user
    console.log("\nTest 4: Calculate Rank for player2@test.com");
    const player2 = await User.findOne({ email: "player2@test.com" }).lean();
    const rank =
      (await User.countDocuments({
        hasCompletedOnboarding: true,
        totalXP: { $gt: player2.totalXP },
      })) + 1;
    const totalUsers = await User.countDocuments({
      hasCompletedOnboarding: true,
    });
    const percentile = Math.round((1 - rank / totalUsers) * 100);

    console.log(`  User: ${player2.username}`);
    console.log(`  Rank: #${rank} of ${totalUsers}`);
    console.log(`  Percentile: Top ${percentile}%`);

    // Test 5: Global statistics
    console.log("\nTest 5: Global Statistics");
    const stats = await User.aggregate([
      { $match: { hasCompletedOnboarding: true } },
      {
        $group: {
          _id: null,
          avgLevel: { $avg: "$level" },
          avgXP: { $avg: "$totalXP" },
          avgStreak: { $avg: "$streak" },
          maxXP: { $max: "$totalXP" },
          minXP: { $min: "$totalXP" },
        },
      },
    ]);

    if (stats[0]) {
      console.log(`  Average Level: ${Math.round(stats[0].avgLevel)}`);
      console.log(`  Average XP: ${Math.round(stats[0].avgXP)}`);
      console.log(`  Average Streak: ${Math.round(stats[0].avgStreak)}`);
      console.log(`  Highest XP: ${stats[0].maxXP}`);
      console.log(`  Lowest XP: ${stats[0].minXP}`);
    }

    console.log("\n✅ All tests completed successfully!");
    console.log("\n📝 Test Users Created:");
    console.log("━".repeat(50));
    TEST_USERS.forEach((user) => {
      console.log(`Email: ${user.email} | Password: ${user.password}`);
    });
    console.log("━".repeat(50));
    console.log("\n💡 You can now:");
    console.log("1. Start the backend server: npm start");
    console.log("2. Start the frontend: cd frontend && npm run dev");
    console.log("3. Login with any test user");
    console.log("4. Navigate to Leaderboard to see rankings!");
    console.log("\n🎮 Test Multi-User:");
    console.log("- Open multiple browsers/incognito windows");
    console.log("- Login with different test users");
    console.log("- Check leaderboard in each window");
    console.log("- All users should see the same rankings!");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n✅ Disconnected from MongoDB");
  }
}

// Run the test
createTestUsers();
