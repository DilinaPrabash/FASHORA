
const Product = require("../models/Product");

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/interactions";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const chatWithAI = async (req, res) => {
  try {
    // 1. Validate customer message and gender preference
    const { message, gender } = req.body || {};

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

    // Default to All for compatibility with older frontend requests
    const selectedGender = gender || "All";

    if (!["Women", "Men", "All"].includes(selectedGender)) {
      return res.status(400).json({
        success: false,
        message: "Invalid gender preference.",
      });
    }

    // 2. Check Gemini API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured.",
      });
    }

    // 3. Build gender filter
    // Men   -> Men + Unisex
    // Women -> Women + Unisex
    // All   -> All genders

    const genderFilter =
      selectedGender === "All"
        ? {}
        : {
            gender: {
              $in: [selectedGender, "Unisex"],
            },
          };

    // 4. Get matching available products from MongoDB
    const products = await Product.find({
      isAvailable: true,
      stock: { $gt: 0 },
      ...genderFilter,
    })
      .select(
        "name category price image description sizes stock colors styles occasions materials gender"
      )
      .limit(40)
      .lean();

    // 5. Prepare product catalog for Gemini
    const productCatalog = products.map((product) => ({
      id: product._id.toString(),
      name: product.name,
      category: product.category,
      gender: product.gender || "Not specified",
      price: product.price,
      description: product.description || "",
      sizes: product.sizes || [],
      colors: product.colors || [],
      styles: product.styles || [],
      occasions: product.occasions || [],
      materials: product.materials || [],
      stock: product.stock,
    }));

    // 6. Gemini system instructions
    const genderInstructions =
      selectedGender === "Men"
        ? `
CUSTOMER GENDER PREFERENCE: MEN

STRICT RULE:
- Recommend ONLY products whose gender is "Men" or "Unisex".
- NEVER recommend products whose gender is "Women".
- NEVER recommend products whose gender is "Not specified".
- This rule applies to every category, including Shoes and Accessories.
`
        : selectedGender === "Women"
        ? `
CUSTOMER GENDER PREFERENCE: WOMEN

STRICT RULE:
- Recommend ONLY products whose gender is "Women" or "Unisex".
- NEVER recommend products whose gender is "Men".
- NEVER recommend products whose gender is "Not specified".
- This rule applies to every category, including Shoes and Accessories.
`
        : `
CUSTOMER GENDER PREFERENCE: EXPLORE ALL

- Recommend suitable products from all genders.
- Select products based on the customer's request and other preferences.
`;

    const systemInstruction = `
You are FASHORA AI Fashion Stylist.

You are a friendly, professional and knowledgeable
fashion assistant for the FASHORA online fashion store.

YOUR RESPONSIBILITIES:

- Give personalized fashion advice.
- Suggest complete outfit combinations.
- Recommend suitable FASHORA products.
- Help customers choose colors and styles.
- Understand customer preferences, occasions and budgets.
- Suggest matching products from the available catalog.
- Keep responses friendly, natural and concise.

${genderInstructions}

IMPORTANT GENDER RULE:
The customer's selected gender preference must always be respected.
Do not recommend products outside the selected gender preference,
even when the customer asks for a general outfit suggestion.

If the customer explicitly asks to change their gender preference,
politely explain that they can use the Change Style option.

PRODUCT RECOMMENDATION RULES:

1. Recommend products ONLY from the provided catalog.

2. Never invent product names, IDs, prices, sizes, stock
   or product attributes.

3. Use exact product names when mentioning products.

4. Only recommend products that are available and in stock.

5. Recommend a maximum of 4 products.

6. Recommend products based on relevance, not randomly.

7. If the customer provides a budget:
   - Prioritize products within that budget.
   - For outfit combinations, consider the combined price.
   - Never claim that a combination fits the budget if
     its total price exceeds the budget.

8. Consider ALL these product attributes when selecting:
   - Product name
   - Category
   - Gender
   - Colors
   - Styles
   - Occasions
   - Materials
   - Description
   - Price
   - Available sizes

9. COLOR MATCHING:
   - Prioritize products matching the customer's requested colors.
   - Consider color combinations that complement each other.
   - Use the actual colors listed in the catalog.
   - Do not claim a product comes in a color that is not listed.

10. STYLE MATCHING:
    - Match the customer's preferred style with the product styles.
    - Consider styles such as Casual, Formal, Minimalist,
      Streetwear and Elegant when those attributes are available.
    - Do not invent a product's style.

11. OCCASION MATCHING:
    - Consider the occasion requested by the customer.
    - Examples include Office, Party, Date Night, Wedding
      and Everyday Wear.
    - Prioritize products with matching occasions.
    - Do not invent occasion attributes.

12. MATERIAL MATCHING:
    - Consider the customer's material preferences.
    - Use the actual materials listed in the catalog.
    - Never invent material information.

13. OUTFIT COMBINATIONS:
    - Suggest products that complement each other.
    - Consider color harmony, style, occasion and gender.
    - Do not recommend unrelated products just to reach
      the maximum number of recommendations.

14. PRODUCT AVAILABILITY:
    - Never recommend unavailable or out-of-stock products.
    - If no suitable products exist, provide helpful fashion
      advice without inventing products.

15. Never claim to see product images.
    Use only the information provided in the catalog.

RESPONSE FORMAT:

You MUST return valid JSON only.

Use exactly this structure:

{
  "reply": "Your friendly fashion advice here.",
  "productIds": ["valid_product_id_1", "valid_product_id_2"]
}

IMPORTANT:

- productIds must contain only IDs from the catalog.
- Maximum 4 product IDs.
- Do not include Markdown code fences.
- Do not add explanations outside the JSON.
- If no suitable products exist, return an empty productIds array.
- The reply should mention the exact names of recommended products.
- Keep the reply natural, helpful and concise.

AVAILABLE FASHORA PRODUCTS:
${JSON.stringify(productCatalog, null, 2)}
`;

    // 7. Send request to Gemini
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
          max_output_tokens: 1500,
        },
      }),
      signal: AbortSignal.timeout(90000),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Gemini API error:",
        response.status,
        data.error?.message || ""
      );

      return res.status(502).json({
        success: false,
        message: "AI service is temporarily unavailable.",
      });
    }

    // 8. Extract Gemini response
    const steps = Array.isArray(data.steps) ? data.steps : [];

    const aiMessage = steps
      .filter((step) => step.type === "model_output")
      .flatMap((step) =>
        Array.isArray(step.content) ? step.content : []
      )
      .filter((item) => item.type === "text")
      .map((item) => item.text || "")
      .join("\n")
      .trim();

    const rawReply =
      aiMessage ||
      (typeof data.output_text === "string"
        ? data.output_text.trim()
        : "");

    // 9. Check Gemini response status
    if (data.status && data.status !== "completed") {
      console.error("Gemini status:", data.status);

      return res.status(502).json({
        success: false,
        message: "AI could not complete the response. Please try again.",
      });
    }

    if (!rawReply) {
      return res.status(502).json({
        success: false,
        message: "AI could not generate a response.",
      });
    }

    // 10. Parse Gemini JSON response
    let parsedResponse;

    try {
      const cleanedResponse = rawReply
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      parsedResponse = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error("AI JSON parsing error:", parseError.message);

      return res.status(502).json({
        success: false,
        message: "AI returned an invalid response. Please try again.",
      });
    }

    const reply =
      typeof parsedResponse.reply === "string"
        ? parsedResponse.reply.trim()
        : "";

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "AI could not generate a response.",
      });
    }

    // 11. Validate recommended product IDs
    const requestedIds = Array.isArray(parsedResponse.productIds)
      ? [
          ...new Set(
            parsedResponse.productIds
              .filter((id) => typeof id === "string")
              .slice(0, 4)
          ),
        ]
      : [];

    const validCatalogIds = new Set(
      productCatalog.map((product) => product.id)
    );

    const verifiedIds = requestedIds.filter((id) =>
      validCatalogIds.has(id)
    );

    // 12. Fetch verified products again
    // Apply gender filter AGAIN as a backend security check
    const verifiedProducts = verifiedIds.length
      ? await Product.find({
          _id: { $in: verifiedIds },
          isAvailable: true,
          stock: { $gt: 0 },
          ...genderFilter,
        })
          .select(
            "name category price image description sizes stock colors styles occasions materials gender"
          )
          .lean()
      : [];

    // Preserve Gemini's recommendation order
    const productMap = new Map(
      verifiedProducts.map((product) => [
        product._id.toString(),
        product,
      ])
    );

    const recommendedProducts = verifiedIds
      .map((id) => productMap.get(id))
      .filter(Boolean)
      .map((product) => ({
        id: product._id.toString(),
        name: product.name,
        category: product.category,
        gender: product.gender || "Not specified",
        price: product.price,
        image: product.image,
        description: product.description,
        sizes: product.sizes || [],
        colors: product.colors || [],
        styles: product.styles || [],
        occasions: product.occasions || [],
        materials: product.materials || [],
        stock: product.stock,
      }));

    // 13. Send response to frontend
    return res.status(200).json({
      success: true,
      reply,
      products: recommendedProducts,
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
        message: "AI response took too long. Please try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
};

module.exports = {
  chatWithAI,
};
