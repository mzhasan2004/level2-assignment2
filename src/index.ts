import type { VercelRequest, VercelResponse } from "@vercel/node";
import app from "../src/app";
import { initDB } from "../src/config/db";

let dbInitialized: Promise<void> | null = null;

const handler = async (req: VercelRequest, res: VercelResponse) => {
  if (!dbInitialized) {
    dbInitialized = initDB();
  }

  try {
    await dbInitialized;
    return app(req, res);
  } catch (error) {
    dbInitialized = null;
    console.error("Database initialization failed:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export default handler;
