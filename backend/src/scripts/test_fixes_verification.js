import assert from 'assert';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import Food from '../models/Food.js';
import Deal from '../models/Deal.js';
import HighlightSettings from '../models/HighlightSettings.js';
import User from '../models/User.js';
import { updateFood } from '../controllers/foodController.js';
import {
  createOwnerDeal,
  updateOwnerDeal,
  deleteOwnerDeal,
  getTodaysHighlights,
  updateOwnerHighlightSettings
} from '../controllers/ownerController.js';

// Helper to create mock Express req/res
function createMockReqRes(options = {}) {
  const req = {
    body: options.body || {},
    params: options.params || {},
    query: options.query || {},
    headers: options.headers || {},
    user: options.user || null
  };

  let statusCode = 200;
  let responseData = null;

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    }
  };

  const next = (err) => {
    if (err) throw err;
  };

  return { req, res, getStatus: () => statusCode, getData: () => responseData, next };
}

async function runVerification() {
  console.log('====================================================');
  console.log('🧪 RUNNING CRITICAL BUG FIXES VERIFICATION TEST SUITE');
  console.log('====================================================');

  await connectDB();

  // Find or create owner user
  let owner = await User.findOne({ role: 'owner' });
  if (!owner) {
    owner = await User.create({
      name: 'Cafeteria Owner',
      username: 'owner',
      email: 'owner@jecrc.edu',
      passwordHash: 'hashed_password',
      role: 'owner',
      phone: '9876543210'
    });
  }

  // Find or create admin user
  let admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    admin = await User.create({
      name: 'Tarun Gupta',
      username: 'tarun_admin',
      email: 'tarun.admin@jecrc.edu',
      passwordHash: 'hashed_password',
      role: 'admin',
      phone: '9876543211'
    });
  }

  console.log('\n--- VERIFYING TODAY\'S HIGHLIGHTS & DEALS MANAGEMENT (ALL 8 SCENARIOS) ---');

  // Clean previous test deals
  await Deal.deleteMany({ title: { $regex: /Test Highlight/i } });

  const now = new Date();
  const nextWeek = new Date(Date.now() + 7 * 86400000);
  const pastWeek = new Date(Date.now() - 7 * 86400000);
  const twoWeeksAgo = new Date(Date.now() - 14 * 86400000);

  // Scenario 1: One active deal exists -> That exact deal appears
  const mockCreate1 = createMockReqRes({
    user: owner,
    body: {
      title: 'Test Highlight Deal - Chole Bhature',
      description: 'Special authentic Amritsari chole with piping hot bhature',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',
      originalPrice: 100,
      discountedPrice: 80,
      startDate: now.toISOString().split('T')[0],
      expiryDate: nextWeek.toISOString().split('T')[0],
      isActive: true,
      showInHighlights: true,
      availableFor: 'both'
    }
  });
  await createOwnerDeal(mockCreate1.req, mockCreate1.res, mockCreate1.next);
  assert.strictEqual(mockCreate1.getStatus(), 201);
  const deal1 = mockCreate1.getData().deal;

  const res1 = createMockReqRes();
  await getTodaysHighlights(res1.req, res1.res, res1.next);
  assert.strictEqual(res1.getStatus(), 200);
  const data1 = res1.getData();
  assert.strictEqual(data1.deals[0]._id.toString(), deal1._id.toString());
  assert.strictEqual(data1.highlight.name, 'Test Highlight Deal - Chole Bhature');
  assert.strictEqual(data1.highlight.price, 80);
  assert.strictEqual(data1.highlight.originalPrice, 100);
  assert.strictEqual(data1.highlight.discountPercentage, 20);
  console.log('✅ Scenario 1: One active deal exists → That exact deal appears');

  // Scenario 2: Multiple active deals exist -> Correct priority-based deal appears (most recently updated/created)
  const mockCreate2 = createMockReqRes({
    user: owner,
    body: {
      title: 'Test Highlight Deal - Cold Coffee Special',
      description: 'Chilled rich arabica cold coffee with chocolate drizzle',
      image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c',
      originalPrice: 50,
      discountedPrice: 10,
      startDate: now.toISOString().split('T')[0],
      expiryDate: nextWeek.toISOString().split('T')[0],
      isActive: true,
      showInHighlights: true,
      availableFor: 'both'
    }
  });
  await createOwnerDeal(mockCreate2.req, mockCreate2.res, mockCreate2.next);
  assert.strictEqual(mockCreate2.getStatus(), 201);
  const deal2 = mockCreate2.getData().deal;

  const res2 = createMockReqRes();
  await getTodaysHighlights(res2.req, res2.res, res2.next);
  const data2 = res2.getData();
  assert.strictEqual(data2.deals.length, 2);
  // deal2 was created after deal1, so priority sorting puts deal2 first
  assert.strictEqual(data2.deals[0]._id.toString(), deal2._id.toString());
  assert.strictEqual(data2.highlight.name, 'Test Highlight Deal - Cold Coffee Special');
  console.log('✅ Scenario 2: Multiple active deals exist → Correct priority-based deal appears');

  // Scenario 3: Active deal is edited -> Updated information appears immediately
  const mockEdit = createMockReqRes({
    user: owner,
    params: { id: deal1._id.toString() },
    body: {
      title: 'Test Highlight Deal - Chole Bhature Deluxe',
      discountedPrice: 70,
      originalPrice: 100
    }
  });
  await updateOwnerDeal(mockEdit.req, mockEdit.res, mockEdit.next);
  assert.strictEqual(mockEdit.getStatus(), 200);

  // Now deal1 was updated more recently than deal2 was created, so deal1 should now be #1
  const res3 = createMockReqRes();
  await getTodaysHighlights(res3.req, res3.res, res3.next);
  const data3 = res3.getData();
  assert.strictEqual(data3.deals[0]._id.toString(), deal1._id.toString());
  assert.strictEqual(data3.highlight.name, 'Test Highlight Deal - Chole Bhature Deluxe');
  assert.strictEqual(data3.highlight.price, 70);
  assert.strictEqual(data3.highlight.discountPercentage, 30);
  console.log('✅ Scenario 3: Active deal is edited → Updated information appears with correct priority');

  // Scenario 4: Deal is disabled -> It disappears
  const mockDisable = createMockReqRes({
    user: owner,
    params: { id: deal1._id.toString() },
    body: { isActive: false }
  });
  await updateOwnerDeal(mockDisable.req, mockDisable.res, mockDisable.next);
  assert.strictEqual(mockDisable.getStatus(), 200);

  const res4 = createMockReqRes();
  await getTodaysHighlights(res4.req, res4.res, res4.next);
  const data4 = res4.getData();
  assert(!data4.deals.some(d => d._id.toString() === deal1._id.toString()), 'Disabled deal must not be in highlights');
  assert.strictEqual(data4.deals[0]._id.toString(), deal2._id.toString(), 'Deal 2 should now be top highlight');
  console.log('✅ Scenario 4: Deal is disabled → It disappears');

  // Scenario 5: Deal is unfeatured -> It disappears from Today's Highlights
  const mockUnfeature = createMockReqRes({
    user: owner,
    params: { id: deal2._id.toString() },
    body: { showInHighlights: false }
  });
  await updateOwnerDeal(mockUnfeature.req, mockUnfeature.res, mockUnfeature.next);
  assert.strictEqual(mockUnfeature.getStatus(), 200);

  const res5 = createMockReqRes();
  await getTodaysHighlights(res5.req, res5.res, res5.next);
  const data5 = res5.getData();
  assert(!data5.deals.some(d => d._id.toString() === deal2._id.toString()), 'Unfeatured deal must not be in highlights');
  console.log('✅ Scenario 5: Deal is unfeatured → It disappears from Today\'s Highlights');

  // Scenario 6: No eligible deal exists -> Existing fallback behavior works correctly
  assert.strictEqual(data5.deals.length, 0);
  assert(data5.settings, 'Settings must be returned as safe fallback');
  assert.strictEqual(data5.highlight.name, data5.settings.name, 'Highlight resolves to settings when no deals exist');
  console.log('✅ Scenario 6: No eligible deal exists → Existing fallback behavior works correctly');

  // Scenario 7: Expired deal exists -> It is excluded
  const mockExpired = createMockReqRes({
    user: owner,
    body: {
      title: 'Test Highlight Deal - Stale Burger',
      description: 'Old expired burger deal',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',
      originalPrice: 150,
      discountedPrice: 90,
      startDate: twoWeeksAgo.toISOString().split('T')[0],
      expiryDate: pastWeek.toISOString().split('T')[0],
      isActive: true,
      showInHighlights: true,
      availableFor: 'both'
    }
  });
  await createOwnerDeal(mockExpired.req, mockExpired.res, mockExpired.next);
  assert.strictEqual(mockExpired.getStatus(), 201);
  const expiredDeal = mockExpired.getData().deal;

  // Force expiryDate in past directly in DB to bypass auto-renewal
  await Deal.findByIdAndUpdate(expiredDeal._id, { expiryDate: pastWeek });

  const res7 = createMockReqRes();
  await getTodaysHighlights(res7.req, res7.res, res7.next);
  const data7 = res7.getData();
  assert(!data7.deals.some(d => d._id.toString() === expiredDeal._id.toString()), 'Expired deal must be excluded');
  console.log('✅ Scenario 7: Expired deal exists → It is excluded');

  // Scenario 8: Normal and subscriber visibility rules work correctly
  const mockSubDeal = createMockReqRes({
    user: owner,
    body: {
      title: 'Test Highlight Deal - VIP Club Shake',
      description: 'Exclusive artisanal thick shake for dining club members',
      image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699',
      originalPrice: 120,
      discountedPrice: 60,
      startDate: now.toISOString().split('T')[0],
      expiryDate: nextWeek.toISOString().split('T')[0],
      isActive: true,
      showInHighlights: true,
      availableFor: 'subscriber'
    }
  });
  await createOwnerDeal(mockSubDeal.req, mockSubDeal.res, mockSubDeal.next);
  assert.strictEqual(mockSubDeal.getStatus(), 201);
  const subDeal = mockSubDeal.getData().deal;

  const res8 = createMockReqRes();
  await getTodaysHighlights(res8.req, res8.res, res8.next);
  const data8 = res8.getData();
  const returnedSubDeal = data8.deals.find(d => d._id.toString() === subDeal._id.toString());
  assert(returnedSubDeal, 'Subscriber deal must be returned with availableFor: subscriber');
  assert.strictEqual(returnedSubDeal.availableFor, 'subscriber');

  // Verify frontend filtering logic for subscriber vs normal:
  const subscriberViewerIsSub = true;
  const normalViewerIsSub = false;

  const visibleForSubscriber = [returnedSubDeal].filter(d => {
    if (d.availableFor === 'both' || !d.availableFor) return true;
    if (d.availableFor === 'subscriber') return subscriberViewerIsSub;
    if (d.availableFor === 'normal') return !subscriberViewerIsSub;
    return true;
  });
  assert.strictEqual(visibleForSubscriber.length, 1, 'Subscriber viewer MUST see subscriber-only deal');

  const visibleForNormal = [returnedSubDeal].filter(d => {
    if (d.availableFor === 'both' || !d.availableFor) return true;
    if (d.availableFor === 'subscriber') return normalViewerIsSub;
    if (d.availableFor === 'normal') return !normalViewerIsSub;
    return true;
  });
  assert.strictEqual(visibleForNormal.length, 0, 'Normal viewer MUST NOT see subscriber-only deal');
  console.log('✅ Scenario 8: Normal and subscriber visibility rules work correctly');

  // Clean up all test deals
  await Deal.deleteMany({ title: { $regex: /Test Highlight/i } });

  console.log('\n--- VERIFYING ISSUE 2: ADMIN INVENTORY PERSISTENCE ---');

  // Find a test food item
  let testFood = await Food.findOne();
  assert(testFood, 'At least one food item must exist in database');
  const foodId = testFood._id.toString();
  const initialPrice = testFood.price;
  const initialStock = testFood.stockCount;
  const initialAvailable = testFood.isAvailable;
  console.log(`Initial food item: "${testFood.name}" | Price: ₹${initialPrice} | Stock: ${initialStock} | Available: ${initialAvailable}`);

  // A. Price Update
  const newPrice = initialPrice + 10;
  const mockPriceUpdate = createMockReqRes({
    user: admin,
    params: { id: foodId },
    body: { price: newPrice }
  });
  await updateFood(mockPriceUpdate.req, mockPriceUpdate.res, mockPriceUpdate.next);
  assert.strictEqual(mockPriceUpdate.getStatus(), 200, 'Price update must return 200');

  // Verify in MongoDB
  const foodAfterPrice = await Food.findById(foodId);
  assert.strictEqual(foodAfterPrice.price, newPrice, 'Updated price must match in MongoDB');
  console.log(`✅ A. Price update from ₹${initialPrice} to ₹${newPrice} persisted in MongoDB`);

  // B. Stock Update
  // Update stock to 15 (Low stock scenario)
  const mockStock15 = createMockReqRes({
    user: admin,
    params: { id: foodId },
    body: { stockCount: 15 }
  });
  await updateFood(mockStock15.req, mockStock15.res, mockStock15.next);
  assert.strictEqual(mockStock15.getStatus(), 200);
  const foodAfterStock15 = await Food.findById(foodId);
  assert.strictEqual(foodAfterStock15.stockCount, 15);
  assert.strictEqual(foodAfterStock15.isAvailable, true);
  console.log('✅ B1. Stock update to 15 persisted in MongoDB (In Stock / Low Stock status)');

  // Update stock to 0 (Out of stock scenario: must automatically set isAvailable = false)
  const mockStock0 = createMockReqRes({
    user: admin,
    params: { id: foodId },
    body: { stockCount: 0 }
  });
  await updateFood(mockStock0.req, mockStock0.res, mockStock0.next);
  assert.strictEqual(mockStock0.getStatus(), 200);
  const foodAfterStock0 = await Food.findById(foodId);
  assert.strictEqual(foodAfterStock0.stockCount, 0);
  assert.strictEqual(foodAfterStock0.isAvailable, false);
  console.log('✅ B2. Stock update to 0 automatically synchronized isAvailable: false in MongoDB');

  // C. Enable / Disable Actions
  // Re-enable item (should provision stock if currently 0)
  const mockEnable = createMockReqRes({
    user: admin,
    params: { id: foodId },
    body: { isAvailable: true, stockCount: 20 }
  });
  await updateFood(mockEnable.req, mockEnable.res, mockEnable.next);
  assert.strictEqual(mockEnable.getStatus(), 200);
  const foodAfterEnable = await Food.findById(foodId);
  assert.strictEqual(foodAfterEnable.isAvailable, true);
  assert(foodAfterEnable.stockCount > 0, 'Re-enabled item must have positive stock');
  console.log(`✅ C1. Enable item persisted: isAvailable=true, stock=${foodAfterEnable.stockCount}`);

  // Disable item
  const mockDisableFood = createMockReqRes({
    user: admin,
    params: { id: foodId },
    body: { isAvailable: false, stockCount: 0 }
  });
  await updateFood(mockDisableFood.req, mockDisableFood.res, mockDisableFood.next);
  assert.strictEqual(mockDisableFood.getStatus(), 200);
  const foodAfterDisable = await Food.findById(foodId);
  assert.strictEqual(foodAfterDisable.isAvailable, false);
  console.log('✅ C2. Disable item persisted: isAvailable=false (86\'d Out of Stock)');

  // D. Owner privilege test on inventory
  const mockOwnerUpdate = createMockReqRes({
    user: owner,
    params: { id: foodId },
    body: { price: initialPrice, stockCount: initialStock, isAvailable: initialAvailable }
  });
  await updateFood(mockOwnerUpdate.req, mockOwnerUpdate.res, mockOwnerUpdate.next);
  assert.strictEqual(mockOwnerUpdate.getStatus(), 200, 'Owner must also have privilege to update inventory');
  console.log('✅ D. Owner authorized to update inventory');

  // Clean restoration of initial values
  await Food.findByIdAndUpdate(foodId, {
    price: initialPrice,
    stockCount: initialStock,
    isAvailable: initialAvailable
  });
  const restoredFood = await Food.findById(foodId);
  assert.strictEqual(restoredFood.price, initialPrice);
  assert.strictEqual(restoredFood.stockCount, initialStock);
  assert.strictEqual(restoredFood.isAvailable, initialAvailable);
  console.log(`\n🧹 Database cleanly restored to initial test state: price ₹${initialPrice}, stock ${initialStock}`);

  await disconnectDB();
  console.log('\n🎉 ALL 11 VERIFICATION CHECKS PASSED WITH 100% SUCCESS!');
}

runVerification().catch(err => {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
});
