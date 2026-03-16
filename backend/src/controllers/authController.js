const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ============================================================
// IN-MEMORY MOCK STORE (replaces PostgreSQL for local testing)
// Resets every time the server restarts — perfect for UI testing
// ============================================================
const mockUsers = [];
let nextId = 1;

// Helper: generate JWT
const generateToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role },
        process.env.JWT_SECRET || 'eduhub_local_dev_secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, role } = req.body;

        // Basic validation
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields.' });
        }

        // Validate role
        const validRoles = ['Student', 'Instructor', 'Admin'];
        const userRole = validRoles.includes(role) ? role : 'Student';

        // Check if user already exists in mock store
        const existingUser = mockUsers.find(u => u.email === email.toLowerCase());
        if (existingUser) {
            return res.status(400).json({ message: 'A user already exists with this email.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user in mock store
        const newUser = {
            user_id: String(nextId++),
            first_name: firstName,
            last_name: lastName,
            email: email.toLowerCase(),
            password_hash: passwordHash,
            role: userRole,
            created_at: new Date().toISOString()
        };

        mockUsers.push(newUser);

        console.log(`\n✅ [MOCK DB] New user registered: ${newUser.email} (${newUser.role})`);
        console.log(`   Total users in mock store: ${mockUsers.length}`);

        // Generate token
        const token = generateToken(newUser.user_id, newUser.role);

        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: newUser.user_id,
                firstName: newUser.first_name,
                lastName: newUser.last_name,
                email: newUser.email,
                role: newUser.role
            },
            token
        });

    } catch (error) {
        console.error('\n❌ UNEXPECTED ERROR IN REGISTER:', error);
        return res.status(500).json({ message: 'Server error during registration.', details: error.message });
    }
};

// @desc    Authenticate a user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password.' });
        }

        // Find user in mock store
        const user = mockUsers.find(u => u.email === email.toLowerCase());
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials. No account found with this email.' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
        }

        console.log(`\n✅ [MOCK DB] User logged in: ${user.email} (${user.role})`);

        // Generate token
        const token = generateToken(user.user_id, user.role);

        return res.json({
            message: 'Login successful',
            user: {
                id: user.user_id,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                role: user.role
            },
            token
        });

    } catch (error) {
        console.error('\n❌ UNEXPECTED ERROR IN LOGIN:', error);
        return res.status(500).json({ message: 'Server error during login.', details: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = mockUsers.find(u => u.user_id === String(req.user.id));

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.json({
            id: user.user_id,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
            role: user.role,
            created_at: user.created_at
        });

    } catch (error) {
        console.error('\n❌ UNEXPECTED ERROR IN GET PROFILE:', error);
        return res.status(500).json({ message: 'Server error fetching profile.', details: error.message });
    }
};
