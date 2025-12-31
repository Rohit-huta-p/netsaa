/*
  Netsa — TypeScript interfaces + Mongoose schemas for:
  - users (auth & common)
  - artists (role profile)
  - organizers (role profile)

  Includes suggested indexes and small helper types.

  Notes:
  - Keep `email` / auth in `users` only.
  - Keep denormalized quick-read fields under `users.cached`.
  - Use transactions for multi-doc atomic operations where needed.
*/

import mongoose, { Schema, Document, Model } from 'mongoose';

/* ---------- TypeScript interfaces ---------- */

export type AuthProvider = 'email' | 'google' | 'apple' | 'phone';
export type Role = 'artist' | 'organizer' | 'admin';

export interface IUserCached {
  slug?: string;
  primaryCity?: string;
  featured?: boolean;
  averageRating?: number;
  totalReviews?: number;
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  phoneNumber?: string;
  authProvider: AuthProvider;
  passwordHash?: string; // optional (SSO flows)
  emailVerifiedAt?: Date;
  phoneVerifiedAt?: Date;
  role: Role;
  displayName?: string;
  profileImageUrl?: string; // small avatar
  kycStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  blocked?: boolean;
  referralCode?: string;
  devices?: Array<{
    platform: 'ios' | 'android' | 'web';
    pushToken?: string;
    lastActive?: Date;
    appVersion?: string;
  }>;
  cached?: IUserCached; // denormalized quick-read fields
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- Artist interface ---------- */

export interface IArtistStats {
  eventsAttended?: number;
  eventsHosted?: number;
  averageRating?: number;
  totalReviews?: number;
  profileViews?: number;
  lastGigAt?: Date;
  totalEarnings?: number;
}

export interface IArtist extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId; // reference to users._id
  firstName?: string;
  lastName?: string;
  bio?: string;
  dob?: Date;
  gender?: string;
  languages?: string[];
  artistType?: string;
  otherArtistType?: string;
  skills?: string[];
  genres?: string[];
  instruments?: string[];
  portfolioThumbs?: string[]; // small thumbs
  galleryCount?: number;
  availabilityId?: mongoose.Types.ObjectId; // ref to availability collection
  bookingPreferences?: Record<string, any>;
  paymentPreferences?: Record<string, any>;
  travelPreferences?: Record<string, any>;
  stats?: IArtistStats;
  featuredUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- Organizer interface ---------- */

export interface IOrganizerStats {
  gigsPosted?: number;
  eventsCreated?: number;
  artistsHired?: number;
  averageRating?: number;
  totalReviews?: number;
  responseRate?: number; // percent
}

export interface IOrganizer extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId; // link to users._id
  organizationName?: string;
  bio?: string;
  organizationWebsite?: string;
  billingDetails?: Record<string, any>;
  organizerStats?: IOrganizerStats;
  verification?: {
    businessVerified?: boolean;
    gstNumber?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

/* ---------- Mongoose Schemas ---------- */

const DeviceSubSchema = new Schema(
  {
    platform: { type: String, enum: ['ios', 'android', 'web'], required: true },
    pushToken: { type: String },
    lastActive: { type: Date },
    appVersion: { type: String }
  },
  { _id: false }
);

const UserCachedSchema = new Schema(
  {
    slug: { type: String, index: true },
    primaryCity: { type: String, index: true },
    featured: { type: Boolean, default: false },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 }
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    phoneNumber: { type: String },
    authProvider: { type: String, enum: ['email', 'google', 'apple', 'phone'], default: 'email' },
    passwordHash: { type: String },

    emailVerifiedAt: { type: Date },
    phoneVerifiedAt: { type: Date },

    role: { type: String, enum: ['artist', 'organizer', 'admin'], required: true, index: true },
    displayName: { type: String },
    profileImageUrl: { type: String },

    kycStatus: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none', index: true },
    blocked: { type: Boolean, default: false },
    referralCode: { type: String, index: true },

    devices: { type: [DeviceSubSchema], default: [] },

    cached: { type: UserCachedSchema, default: {} }
  },
  { timestamps: true }
);

// Suggested compound indexes for users (fast discovery queries)
UserSchema.index({ role: 1, 'cached.primaryCity': 1 });
UserSchema.index({ 'cached.featured': 1, 'cached.averageRating': -1 });
UserSchema.index({ referralCode: 1 });

/* ---------- Artist Schema ---------- */
const ArtistStatsSchema = new Schema(
  {
    eventsAttended: { type: Number, default: 0 },
    eventsHosted: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 },
    lastGigAt: { type: Date },
    totalEarnings: { type: Number, default: 0 }
  },
  { _id: false }
);

const ArtistSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    firstName: { type: String },
    lastName: { type: String },
    userName: {type: String},
    artistType: { type: String, index: true },
    bio: { type: String },
    dob: { type: Date },
    gender: { type: String },
    languages: { type: [String], default: [] },
    specialities: { type: [String], default: [], index: true },
    portfolioThumbs: { type: [String], default: [] },
    galleryCount: { type: Number, default: 0 },
    availabilityId: { type: Schema.Types.ObjectId },
    stats: { type: ArtistStatsSchema, default: {} },
    featuredUntil: { type: Date }
  },
  { timestamps: true }
);

// Artist indexes
ArtistSchema.index({ userId: 1 }, { unique: true });
ArtistSchema.index({ artistType: 1, skills: 1, genres: 1 });
ArtistSchema.index({ 'stats.averageRating': -1, 'stats.profileViews': -1 });
ArtistSchema.index({ featuredUntil: 1 });



/* ---------- Organizer Schema ---------- */
const OrganizerStatsSchema = new Schema(
  {
    gigsPosted: { type: Number, default: 0 },
    eventsCreated: { type: Number, default: 0 },
    artistsHired: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    responseRate: { type: Number, default: 0 }
  },
  { _id: false }
);

const OrganizerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    organizationName: { type: String, index: true },
    organizationType: { type: String },
    bio: { type: String },
    organizationWebsite: { type: String },
    billingDetails: { type: Schema.Types.Mixed, default: {} },

    organizerStats: { type: OrganizerStatsSchema, default: {} },
    verification: {
      businessVerified: { type: Boolean, default: false },
      gstNumber: { type: String }
    }
  },
  { timestamps: true }
);

OrganizerSchema.index({ userId: 1 }, { unique: true });
OrganizerSchema.index({ 'organizerStats.averageRating': -1 });

/* ---------- Models export ---------- */

export const UserModel: Model<IUser> = mongoose.models.User as any || mongoose.model<IUser>('User', UserSchema);
export const ArtistModel: Model<IArtist> = mongoose.models.Artist as any || mongoose.model<IArtist>('Artist', ArtistSchema);
export const OrganizerModel: Model<IOrganizer> = mongoose.models.Organizer as any || mongoose.model<IOrganizer>('Organizer', OrganizerSchema);

/* ---------- Helper: create missing indexes (call once at app start if desired) ---------- */
export async function ensureIndexes() {
  await UserModel.createIndexes();
  await ArtistModel.createIndexes();
  await OrganizerModel.createIndexes();
}

/* ---------- Usage notes ----------
 - To fetch a full artist profile by slug:
   1) find user by cached.slug -> user._id
   2) find artist by userId
   or use aggregate $lookup to join in a single query.

 - Keep transactional operations (create user + artist) inside a session when using replica sets:
   const session = await mongoose.startSession();
   session.startTransaction();
   try { ... await session.commitTransaction(); } catch { await session.abortTransaction(); }

 - Keep `email` only on User; don't duplicate in role docs to avoid uniqueness issues.
*/
