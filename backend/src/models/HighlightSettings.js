import mongoose from 'mongoose';

const highlightSettingsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: 'Super Loaded Burger Feast',
      trim: true
    },
    description: {
      type: String,
      default: "Chef's curated picks with exclusive campus discounts",
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be 0 or greater'],
      default: 84
    },
    badge: {
      type: String,
      default: "TODAY'S SPECIAL",
      trim: true
    },
    badgeText: {
      type: String,
      default: "TODAY'S SPECIAL",
      trim: true
    },
    ctaText: {
      type: String,
      default: 'Order Now',
      trim: true
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800',
      trim: true
    },
    overlayEnabled: {
      type: Boolean,
      default: true
    },
    overlayIntensity: {
      type: String,
      enum: ['light', 'medium', 'dark', 'strong'],
      default: 'medium'
    },
    heading: {
      type: String,
      default: "Today's Special Highlights",
      trim: true
    },
    subtitle: {
      type: String,
      default: "Chef's curated picks with exclusive campus discounts",
      trim: true
    },
    backgroundImage: {
      type: String,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to keep badge/badgeText and description/subtitle synchronized
highlightSettingsSchema.pre('save', function (next) {
  if (this.badge && !this.badgeText) {
    this.badgeText = this.badge;
  } else if (this.badgeText && !this.badge) {
    this.badge = this.badgeText;
  }
  if (!this.description && this.subtitle) {
    this.description = this.subtitle;
  }
  next();
});

const HighlightSettings = mongoose.model('HighlightSettings', highlightSettingsSchema);
export default HighlightSettings;
