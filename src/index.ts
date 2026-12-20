const handler = async (req: any, res: any) => {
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
