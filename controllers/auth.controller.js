const User = require("../models/user.model");
const jwt = require("jsonwebtoken");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

exports.register = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: "Please provide name, email, and password." });
    }
    try {
const newUser = await User.create({ name, email, password, role: 'Customer' });
        const token = signToken(newUser._id);
        newUser.password = undefined;
        res.status(201).json({ status: "success", token, data: { user: newUser } });
    } catch (error) {
        res.status(500).json({ message: "Error creating user", error: error.message });
    }
};
exports.login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Please provide email and password!" });

    try {
        // 1. Find the user by email, requesting the password field
        const user = await User.findOne({ email }).select("+password");

        // 2. Check if user exists and if the password is properly hashed
        if (!user || !user.password || !user.password.startsWith('$2')) {
            console.error(`Authentication failed for ${email}: User not found or password is not hashed.`);
            return res.status(401).json({ message: "Incorrect email or password" });
        }
        
        // 3. Compare the provided password with the hashed password from the database
        if (!(await user.correctPassword(password, user.password))) {
            return res.status(401).json({ message: "Incorrect email or password" });
        }

        // 4. ✅ NEW, MORE ROBUST FIX:
        // Check the user's role and ensure branch exists if they are staff
        let finalUser = user;
        if (user.role === 'Staff') {
            // CRITICAL CHECK: Make sure the branch field exists before trying to populate it.
            if (!user.branch) {
                console.error(`Login failed for staff member ${email}: No branch is assigned to this account.`);
                return res.status(500).json({ message: "Server configuration error: Staff account is missing branch assignment." });
            }
            // Now it's safe to re-fetch and populate
            finalUser = await User.findById(user._id).populate({ path: 'branch', select: 'name address' });
        }

        // 5. Create and send the token
        const token = signToken(finalUser._id);
        finalUser.password = undefined; // Don't send back password
        
        res.status(200).json({ status: "success", token, data: { user: finalUser } });
    } catch (error) {
        console.error("LOGIN ERROR:", error);
        res.status(500).json({ message: "Server error during login", error: error.message });
    }
};


exports.getMe = (req, res) => {
    res.status(200).json({ status: 'success', data: { user: req.user } });
};
