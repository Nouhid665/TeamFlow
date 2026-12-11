const app = require("./src/app");
const connectDB = require("./src/config/database");
require("dotenv").config();

const startServer = async () => {
    try {
        await connectDB();

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });

    } catch (error) {
        console.log("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();