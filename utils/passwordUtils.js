import bcrypt from "bcryptjs";

// Hash a password before saving it
export const hashPassword = async (password) => {
    const saltRounds = 10;

    const hashedPassword = await bcrypt.hash(
        password,
        saltRounds
    );

    return hashedPassword;
};


// Compare a login password with its stored hash
export const comparePassword = async (
    password,
    hashedPassword
) => {
    return await bcrypt.compare(
        password,
        hashedPassword
    );
};