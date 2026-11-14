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

  console.log('\n--- VERIFYING ISSUE 1: OWNER PORTAL & TODAY\'S HIGHLIGHTS ---');

  // Clean previous test deals
  await Deal.deleteMany({ title: { $regex: /Test Highlight/i } });

  // 1. Create a new highlight deal through Owner Controller
  const now = new Date();
  const nextWeek = new Date(Date.now() + 7 * 86400000);

  const mockCreate = createMockReqRes({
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

  await createOwnerDeal(mockCreate.req, mockCreate.res, mockCreate.next);
  assert.strictEqual(mockCreate.getStatus(), 201, 'Deal creation must return 201 Created');
  const createdDeal = mockCreate.getData().deal;
  assert(createdDeal, 'Created deal must be returned');
  assert.strictEqual(createdDeal.showInHighlights, true, 'Deal showInHighlights must be true');
  assert.strictEqual(createdDeal.discountPercentage, 20, 'Discount must be calculated as 20%');

  // Verify in MongoDB
  const dbDeal = await Deal.findById(createdDeal._id);
  assert(dbDeal, 'Deal must exist in MongoDB');
  assert.strictEqual(dbDeal.title, 'Test Highlight Deal - Chole Bhature');
  console.log('✅ 1. New highlight deal successfully created and persisted in MongoDB');

  // 2. Test getTodaysHighlights resolves this deal as the primary highlight
  const mockHighlights1 = createMockReqRes();
  await getTodaysHighlights(mockHighlights1.req, mockHighlights1.res, mockHighlights1.next);
  assert.strictEqual(mockHighlights1.getStatus(), 200, 'getTodaysHighlights must return 200');
  const hData1 = mockHighlights1.getData();
  assert(hData1.success, 'Response must be success: true');
  assert(hData1.deals.length > 0, 'Deals array must contain at least 1 deal');
  assert.strictEqual(hData1.deals[0]._id.toString(), createdDeal._id.toString(), 'Top deal must be our created deal');
  assert(hData1.highlight, 'Highlight must be populated');
  assert.strictEqual(hData1.highlight.name, 'Test Highlight Deal - Chole Bhature');
  assert.strictEqual(hData1.highlight.price, 80);
  assert.strictEqual(hData1.highlight.originalPrice, 100);
  assert.strictEqual(hData1.highlight.discountPercentage, 20);
  assert.strictEqual(hData1.highlight.availableFor, 'both');
  console.log('✅ 2. Home Page getTodaysHighlights successfully returns the latest owner-created highlight');

  // 3. Update the highlight deal
  const mockUpdateDeal = createMockReqRes({
    user: owner,
    params: { id: createdDeal._id.toString() },
    body: {
      title: 'Test Highlight Deal - Updated Chole Bhature',
      discountedPrice: 75,
      originalPrice: 100
    }
  });
  await updateOwnerDeal(mockUpdateDeal.req, mockUpdateDeal.res, mockUpdateDeal.next);
  assert.strictEqual(mockUpdateDeal.getStatus(), 200, 'Update deal must return 200');

  // Verify MongoDB updated
  const updatedDbDeal = await Deal.findById(createdDeal._id);
  assert.strictEqual(updatedDbDeal.title, 'Test Highlight Deal - Updated Chole Bhature');
  assert.strictEqual(updatedDbDeal.discountedPrice, 75);
  assert.strictEqual(updatedDbDeal.discountPercentage, 25);

  // Check getTodaysHighlights returns updated values
  const mockHighlights2 = createMockReqRes();
  await getTodaysHighlights(mockHighlights2.req, mockHighlights2.res, mockHighlights2.next);
  const hData2 = mockHighlights2.getData();
  assert.strictEqual(hData2.highlight.name, 'Test Highlight Deal - Updated Chole Bhature');
  assert.strictEqual(hData2.highlight.price, 75);
  assert.strictEqual(hData2.highlight.discountPercentage, 25);
  console.log('✅ 3. Updates to existing highlight persist in MongoDB and reflect immediately in highlights endpoint');

  // 4. Test disabling/unfeaturing the highlight
  const mockDisable = createMockReqRes({
    user: owner,
    params: { id: createdDeal._id.toString() },
    body: { showInHighlights: false }
  });
  await updateOwnerDeal(mockDisable.req, mockDisable.res, mockDisable.next);
  assert.strictEqual(mockDisable.getStatus(), 200);

  const mockHighlights3 = createMockReqRes();
  await getTodaysHighlights(mockHighlights3.req, mockHighlights3.res, mockHighlights3.next);
  const hData3 = mockHighlights3.getData();
  assert(!hData3.deals.some(d => d._id.toString() === createdDeal._id.toString()), 'Disabled deal must not be in highlights');
  console.log('✅ 4. Disabled/unfeatured highlight disappears from highlights endpoint');

  // 5. Test deleting the deal
  const mockDelete = createMockReqRes({
    user: owner,
    params: { id: createdDeal._id.toString() }
  });
  await deleteOwnerDeal(mockDelete.req, mockDelete.res, mockDelete.next);
  assert.strictEqual(mockDelete.getStatus(), 200);
  const deletedCheck = await Deal.findById(createdDeal._id);
  assert.strictEqual(deletedCheck, null, 'Deleted deal must no longer exist in MongoDB');
  console.log('✅ 5. Deleted highlight removed permanently from MongoDB and public highlights');

  // 6. Test fallback to HighlightSettings when no deals are highlighted
  const mockHighlightsFallback = createMockReqRes();
  await getTodaysHighlights(mockHighlightsFallback.req, mockHighlightsFallback.res, mockHighlightsFallback.next);
  const hDataFallback = mockHighlightsFallback.getData();
  assert(hDataFallback.settings, 'Settings must be returned');
  console.log('✅ 6. Safe fallback to HighlightSettings when no custom deals are featured');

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
