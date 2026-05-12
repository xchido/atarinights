// Approve Tier A venues (IDs 60002-60010) via the admin review endpoint
// First we need to log in as admin - we'll use the dev server which has direct DB access

const BASE_URL = 'https://atarinights.com';

// The review endpoint requires admin auth. Let's use the dev server's direct DB access instead.
// We'll write a server-side script that imports the db functions directly.

import { execSync } from 'child_process';

// Tier A submission IDs to approve
const tierAIds = [60002, 60003, 60004, 60005, 60006, 60007, 60008, 60009, 60010];

// Test venue to reject
const testId = 60001;

console.log('=== APPROVING TIER A VENUES ===\n');
console.log('Note: The admin review endpoint requires authentication.');
console.log('We need to approve these through the admin panel UI.\n');

// Print the IDs for reference
console.log('Tier A IDs to approve:', tierAIds.join(', '));
console.log('Test venue to reject:', testId);
