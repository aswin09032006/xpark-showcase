const User = require('../models/User');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { backendLogger } = require('../config/logger');

// Mock Email Service
const sendEmailMock = async ({ to, subject, text, html }) => {
    backendLogger.info(`[Mock Email Service] Sending email to: ${to}`);
    backendLogger.info(`[Mock Email Service] Subject: ${subject}`);
    backendLogger.info(`[Mock Email Service] Body: ${text || 'HTML Content'}`);
    if (text && text.includes('code')) {
        backendLogger.info(`[Mock Email Service] *** VERIFICATION CODE ***: ${text.match(/\d{6}/)?.[0]}`);
    }
    return Promise.resolve();
};

const gen = u => ({
    accessToken: jwt.sign({ id: u._id, role: u.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN }),
    refreshToken: jwt.sign({ id: u._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN }),
    role: u.role,
    user: {
        id: u._id,
        username: u.username,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role
    }
});

// --- REGISTRATION FLOW (Public) ---

exports.registerStart = async (req, res) => {
    try {
        const { email } = req.body;
        if (await User.findOne({ email, isVerified: true })) {
            return res.status(400).json({ msg: 'An active account with this email already exists.' });
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedCode = crypto.createHash('sha256').update(code).digest('hex');

        await User.updateOne(
            { email: email.toLowerCase() },
            {
                $set: {
                    verificationCode: hashedCode,
                    verificationCodeExpires: Date.now() + 10 * 60 * 1000, // 10 minute expiry
                    isVerified: false
                }
            },
            { upsert: true }
        );

        await sendEmailMock({ to: email, subject: 'Your Verification Code', text: `Your verification code is: ${code}` });
        res.status(200).json({ msg: 'Verification code sent to your email.' });
    } catch (err) {
        backendLogger.error(err);
        res.status(500).json({ msg: 'Server error while sending code.' });
    }
};

exports.registerVerify = async (req, res) => {
    try {
        const { email, code } = req.body;
        const hashedCode = crypto.createHash('sha256').update(code).digest('hex');

        const user = await User.findOne({
            email: email.toLowerCase(),
            verificationCode: hashedCode,
            verificationCodeExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid or expired verification code.' });
        }

        res.status(200).json({ msg: 'Code verified successfully.' });
    } catch (err) {
        backendLogger.error(err);
        res.status(500).json({ msg: 'Server error during verification.' });
    }
};

exports.registerComplete = async (req, res) => {
    try {
        const { email, code, firstName, lastName, username, password } = req.body;
        const hashedCode = crypto.createHash('sha256').update(code).digest('hex');

        const user = await User.findOne({
            email: email.toLowerCase(),
            verificationCode: hashedCode,
            verificationCodeExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Verification has expired or is invalid. Please start over.' });
        }

        let finalUsername = username || `${firstName} ${lastName}`.trim();

        const usernameExists = await User.findOne({ username: finalUsername, _id: { $ne: user._id } });
        if (usernameExists) {
            return res.status(400).json({ msg: 'This username is already taken. Please choose another one.' });
        }

        const studentId = crypto.randomBytes(8).toString('hex');

        user.firstName = firstName;
        user.lastName = lastName;
        user.username = finalUsername;
        user.password = password;
        user.isVerified = true;
        user.isApproved = true;
        user.verificationCode = undefined;
        user.verificationCodeExpires = undefined;
        user.studentId = studentId;

        await user.save();

        res.status(201).json({ msg: 'Registration complete! You can now log in.' });
    } catch (err) {
        backendLogger.error(err);
        res.status(500).json({ msg: 'Server error during registration completion.' });
    }
};

// --- LOGIN & OTHER AUTH ---

exports.login = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email }).select('+password');
        if (!user || !(await user.matchPassword(req.body.password))) return res.status(400).json({ msg: 'Invalid credentials' });
        if (!user.isVerified) return res.status(401).json({ msg: 'Please verify your email.' });

        res.json(gen(user));
    } catch (err) {
        backendLogger.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (user) {
            const token = user.getResetPasswordToken();
            await user.save({ validateBeforeSave: false });

            // Mocked Frontend URL
            const resetUrl = `http://localhost:5173/reset-password/${token}`;

            await sendEmailMock({
                to: user.email,
                subject: 'Password Reset Request',
                text: `Reset your password here: ${resetUrl}`
            });
        }
        res.status(200).json({ msg: 'If a user with that email exists, a reset link has been sent.' });
    } catch (err) {
        backendLogger.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.resetPassword = async (req, res) => {
    const { password } = req.body;
    try {
        const user = await User.findOne({
            passwordResetToken: crypto.createHash('sha256').update(req.params.resetToken).digest('hex'),
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ msg: 'Invalid or expired token' });

        user.password = password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        res.status(200).json({ msg: 'Password updated successfully.' });
    } catch (err) {
        backendLogger.error(err);
        res.status(500).json({ msg: 'Server error' });
    }
};

exports.refreshToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ msg: 'Refresh token required' });

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) return res.status(401).json({ msg: 'User not found' });

        const accessToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN });
        res.json({ accessToken });
    } catch (err) {
        backendLogger.error(err);
        return res.status(403).json({ msg: 'Invalid or expired refresh token' });
    }
};
