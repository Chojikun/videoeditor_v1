// Test script to check clerkClient() behavior
import { clerkClient } from "@clerk/nextjs/server";

async function testClerkClient() {
  console.log("Testing clerkClient()...");
  console.log("clerkClient type:", typeof clerkClient);
  console.log("clerkClient value:", clerkClient);
  
  try {
    const client = await clerkClient();
    console.log("client (awaited) type:", typeof client);
    console.log("client (awaited) value:", client);
    console.log("client.users:", client?.users);
  } catch (error) {
    console.error("Error with await clerkClient():", error);
  }
  
  try {
    const clientSync = clerkClient();
    console.log("clientSync (not awaited) type:", typeof clientSync);
    console.log("clientSync (not awaited) value:", clientSync);
    console.log("clientSync.users:", (clientSync as any)?.users);
  } catch (error) {
    console.error("Error with clerkClient():", error);
  }
}

testClerkClient();

