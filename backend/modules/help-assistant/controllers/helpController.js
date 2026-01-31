import { asyncHandler } from "../../../utils/asyncHandler.js";
import { successResponse, errorResponse } from "../../../utils/responseHelper.js";
import { getHelpResponse } from "../services/helpService.js";

/**
 * Help Assistant Controller
 * @route POST /api/help/chat
 * @access Private
 */
export const chatHelpAssistant = asyncHandler(async (req, res) => {
  const { message, history } = req.body || {};

  if (!message || typeof message !== "string") {
    return errorResponse(res, "Message is required", 400);
  }

  const result = await getHelpResponse({ message, history });

  return successResponse(res, result, "Help response generated successfully");
});

export default {
  chatHelpAssistant,
};
