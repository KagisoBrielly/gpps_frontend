import 'dotenv/config';
import { auth } from '../backend/src/lib/auth.js';

async function main() {
    try {
        const response = await auth.api.signUpEmail({
            body: {
                email: "test_missing_name@example.com",
                password: "Password@123",
                name: "Test User",
                userType: "citizen",
                idType: "national_id",
                firstName: "Test",
                lastName: "User"
            }
        });
        console.log("Success:", response);
    } catch (e) {
        console.error("Error:", e);
    } finally {
        process.exit(0);
    }
}
main();
