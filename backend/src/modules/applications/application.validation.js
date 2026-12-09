const { z } = require("zod");

const createApplicationSchema = {
  body: z.object({
    driveId: z
      .string({ required_error: "driveId is required" })
      .trim()
      .min(1, "driveId is required")
      .max(128, "Invalid drive ID format")
  })
};

module.exports = {
  createApplicationSchema
};
