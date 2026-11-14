import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import HighlightSettings from '../models/HighlightSettings.js';

export const bootstrapOwner = async () => {
  try {
    const targetUsername = (process.env.OWNER_USERNAME || 'owner').trim().toLowerCase();
    const targetEmail = (process.env.OWNER_EMAIL || 'owner@jecrc.edu').trim().toLowerCase();
    const defaultPassword = process.env.OWNER_DEFAULT_PASSWORD || 'TTBrothers';

    // 1. Search for existing owner by role, username, OR email
    let owner = await User.findOne({
      $or: [
        { role: 'owner' },
        { username: targetUsername },
        { email: targetEmail }
      ]
    }).select('+passwordHash');

    if (!owner) {
      // Create new owner record with default credentials
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(defaultPassword, salt);

      owner = await User.create({
        name: 'Cafeteria Owner',
        username: targetUsername,
        email: targetEmail,
        passwordHash,
        role: 'owner',
        mustChangePassword: true,
        phone: '9876543210'
      });

      console.log('🔒 [Bootstrap] Owner account initialized successfully with secure credentials.');
    } else {
      console.log('🔒 [Bootstrap] Owner record located in database.');

      // Safely determine whether the stored password matches the configured default password
      const isDefaultMatch = owner.passwordHash
        ? await bcrypt.compare(defaultPassword, owner.passwordHash)
        : false;

      // An account is an activated Owner account if:
      // - mustChangePassword is false
      // - AND it has been initialized by bootstrap (phone === '9876543210')
      // - AND its password does not match default (owner has set a custom password)
      const isActivatedOwner = (owner.mustChangePassword === false && owner.phone === '9876543210' && !isDefaultMatch);

      if (isActivatedOwner) {
        // PRESERVE ACTIVATED CUSTOM PASSWORD
        // Only verify essential identity attributes without touching credentials
        let updateFields = {};
        if (owner.role !== 'owner') updateFields.role = 'owner';
        if (owner.username !== targetUsername) updateFields.username = targetUsername;
        if (!owner.email) updateFields.email = targetEmail;

        if (Object.keys(updateFields).length > 0) {
          await User.findOneAndUpdate({ _id: owner._id }, { $set: updateFields });
          console.log('🔒 [Bootstrap] Owner account attributes verified.');
        } else {
          console.log('🔒 [Bootstrap] Owner account verified (activated custom password preserved).');
        }
      } else {
        // UNINITIALIZED / LEGACY ACCOUNT REQUIRING SYNCHRONIZATION:
        // Either the account is unactivated, predates initial bootstrap, or password hash is out of sync.
        console.log('🔒 [Bootstrap] Repairing and synchronizing uninitialized/legacy owner credentials...');

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(defaultPassword, salt);

        await User.findOneAndUpdate(
          { _id: owner._id },
          {
            $set: {
              name: owner.name || 'Cafeteria Owner',
              username: targetUsername,
              email: targetEmail,
              role: 'owner',
              passwordHash,
              mustChangePassword: true,
              phone: '9876543210'
            }
          },
          { new: true }
        );

        console.log('🔒 [Bootstrap] Owner account successfully repaired and synchronized with default credentials.');
      }
    }

    // Initialize HighlightSettings if none exists
    const settingsCount = await HighlightSettings.countDocuments();
    if (settingsCount === 0) {
      await HighlightSettings.create({
        name: 'Super Loaded Burger Feast',
        description: "Chef's curated picks with exclusive campus discounts",
        price: 84,
        badge: "TODAY'S SPECIAL",
        badgeText: "TODAY'S SPECIAL",
        ctaText: 'Order Now',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800',
        overlayEnabled: true,
        overlayIntensity: 'medium',
        heading: "Today's Special Highlights",
        subtitle: "Chef's curated picks with exclusive campus discounts"
      });
      console.log('✨ [Bootstrap] Default Highlight Settings initialized.');
    } else {
      // Ensure existing HighlightSettings document has only genuinely missing fields backfilled
      const existingSettings = await HighlightSettings.findOne();
      if (existingSettings) {
        let modified = false;
        if (existingSettings.price === undefined || existingSettings.price === null) {
          existingSettings.price = 84;
          modified = true;
        }
        if (!existingSettings.name) {
          existingSettings.name = 'Super Loaded Burger Feast';
          modified = true;
        }
        if (!existingSettings.image) {
          existingSettings.image = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800';
          modified = true;
        }
        if (!existingSettings.badge) {
          existingSettings.badge = existingSettings.badgeText || "TODAY'S SPECIAL";
          modified = true;
        }
        if (!existingSettings.description) {
          existingSettings.description = existingSettings.subtitle || "Chef's curated picks with exclusive campus discounts";
          modified = true;
        }
        if (modified) {
          await existingSettings.save();
          console.log('✨ [Bootstrap] Existing Highlight Settings backfilled for genuinely missing fields only.');
        }
      }
    }
  } catch (error) {
    console.error('❌ [Bootstrap] Failed to bootstrap Owner or Highlight Settings:', error.message);
  }
};
