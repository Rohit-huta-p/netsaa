import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    email: string;
    phoneNumber?: string;
    displayName?: string;
    profileImageUrl?: string;
}

const UserSchema = new Schema<IUser>(
    {
        email: { type: String, required: true, unique: true },
        phoneNumber: { type: String },
        displayName: { type: String },
        profileImageUrl: { type: String },
    },
    { timestamps: true }
);

// We need to check if the model is already compiled to avoid OverwriteModelError
// in case this file is imported multiple times or during hot reloads
const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
