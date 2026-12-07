import app from "./app";
import env from "./config/env";
import { initDB } from "./config/db";

const main = async () => {
  try {
    await initDB();

    app.listen(Number(env.port), () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

main();
