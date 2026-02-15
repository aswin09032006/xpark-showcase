const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
    username: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, select: false },
    role: { type: String, enum: ['student', 'schooladmin', 'superadmin'], default: 'student' },
    // Simplified for showcase: School is just a string, not a reference
    school: { type: String, default: 'Demo School' },
    isApproved: { type: Boolean, default: true }, // Auto-approve for demo
    isVerified: { type: Boolean, default: false },
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    nickname: { type: String, default: '' },
    avatar: { style: { type: String, enum: ['initials', 'placeholder'], default: 'initials' } },
    displayName: { type: String, default: '' },
    city: { type: String, default: '' },
    county: { type: String },
    studentId: { type: String, unique: true, sparse: true },
    yearGroup: { type: Number, default: 0 },
    landingPagePreference: { type: String, default: 'Dashboard' },
    isFirstLogin: { type: Boolean, default: true },

    // Auth fields
    verificationCode: String,
    verificationCodeExpires: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,

    date: { type: Date, default: Date.now }
}, { timestamps: true });

UserSchema.pre('save', async function (next) {
    if (!this.isModified('password') || !this.password) return next();
    this.password = await bcrypt.hash(this.password, await bcrypt.genSalt(10));
    next();
});

UserSchema.methods.matchPassword = async function (p) { return await bcrypt.compare(p, this.password); };

UserSchema.methods.getResetPasswordToken = function (durationInMs = 10 * 60 * 1000) {
    const resetToken = crypto.randomBytes(20).toString('hex');
    this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetExpires = Date.now() + durationInMs;
    return resetToken;
};

module.exports = mongoose.model('User', UserSchema);
