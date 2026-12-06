
const Product = require("../models/Product");

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/interactions";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const chatWithAI = async (req, res) => {
  try {
    // 1. Validate customer message
    const { message } = req.body || {};

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (message.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Message must be less than 500 characters.",
      });
    }

    // 2. Check Gemini API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured.",
      });
    }

    // 3. Get available products from MongoDB
    const products = await Product.find({
      isAvailable: true,
      stock: { $gt: 0 },
    })
      .select("name category price description sizes stock")
      .limit(40)
      .lean();

    // 4. Prepare real product catalog
    const productCatalog = products.map((product) => ({
      id: product._id.toString(),
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      sizes: product.sizes,
      stock: product.stock,
    }));

    // 5. Fashion stylist instructions
    const systemInstruction = `
You are FASHORA AI Fashion Stylist.

You are a friendly, professional and helpful fashion
assistant for the FASHORA online fashion store.

YOUR RESPONSIBILITIES:
- Help customers choose fashionable outfits.
- Give styling and fashion advice.
- Recommend suitable FASHORA products.
- Suggest outfit combinations.
- Help customers choose colours and styles.
- Keep answers friendly, natural and concise.

IMPORTANT PRODUCT RULES:
- Recommend products ONLY from the catalog below.
- Never invent product names or product IDs.
- Never invent prices, sizes or stock information.
- Use LKR when discussing prices.
- Only recommend products with available stock.
- If no suitable product exists, explain honestly.
- Do not claim that a product is available if it is not.
- Do not invent product features or descriptions.

AVAILABLE FASHORA PRODUCTS:

${JSON.stringify(productCatalog, null, 2)}

Always answer the customer's fashion-related questions
helpfully and naturally.
`;

    // 6. Send request to Gemini API
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },

      body: JSON.stringify({
        model: GEMINI_MODEL,
        input: message.trim(),
        system_instruction: systemInstruction,
        store: false,

        generation_config: {
          thinking_level: "low",
          max_output_tokens: 1000,
        },
      }),

      signal: AbortSignal.timeout(90000),
    });

    // 7. Read API response
    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Gemini API request failed:",
        response.status,
        data.error?.code || "Unknown error",
        data.error?.message || ""
      );

      return res.status(502).json({
        success: false,
        message:
          "AI service is temporarily unavailable. Please try again.",
      });
    }

    // 8. Debug Gemini response
    console.log("Gemini status:", data.status);
    console.log(
      "Gemini incomplete details:",
      JSON.stringify(data.incomplete_details || null)
    );

    // 9. Extract AI response
    const steps = Array.isArray(data.steps) ? data.steps : [];

    const modelOutput = steps.filter(
      (step) => step.type === "model_output"
    );

    const aiMessage = modelOutput
      .flatMap((step) =>
        Array.isArray(step.content) ? step.content : []
      )
      .filter((item) => item.type === "text")
      .map((item) => item.text || "")
      .join("\n")
      .trim();

    const finalReply =
      aiMessage ||
      (typeof data.output_text === "string"
        ? data.output_text.trim()
        : "");

    console.log(
      "Gemini response extracted:",
      finalReply ? "Text received" : "No text received"
    );

    // 10. Handle incomplete response
    if (data.status && data.status !== "completed") {
      console.error(
        "Gemini interaction did not complete:",
        data.status
      );

      if (finalReply) {
        console.warn(
          "Gemini returned partial text. Not sending it as a completed answer."
        );
      }

      return res.status(502).json({
        success: false,
        message:
          "AI could not complete the response. Please try again.",
      });
    }

    // 11. Check final response
    if (!finalReply) {
      console.error(
        "Gemini returned no usable text:",
        JSON.stringify(data.steps || [])
      );

      return res.status(502).json({
        success: false,
        message:
          "AI could not generate a response. Please try again.",
      });
    }

    // 12. Send successful response
    return res.status(200).json({
      success: true,
      reply: finalReply,
    });

  } catch (error) {
    console.error(
      "AI Chat Error:",
      error.name,
      error.message
    );

    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      return res.status(504).json({
        success: false,
        message:
          "AI response took too long. Please try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Something went wrong. Please try again.",
    });
  }
};

module.exports = {
  chatWithAI,
};
