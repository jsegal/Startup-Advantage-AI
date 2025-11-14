import { GoogleGenAI, Type } from "@google/genai";
import type { StartupIdea, SurveyAnswers, HelpSurveyAnswers } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Using a placeholder. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "YOUR_API_KEY_HERE" });

const affiliateLinks = `
- **Abacus AI:** An all-in-one AI creativity platform featuring hundreds of AI models & vibe coding for one low price, eliminating the need to maintain several or many expensive subscriptions. Link: https://bit.ly/try-abacus-ai. Suggest this for tasks involving content creation, design, or leveraging multiple AI models.
- **GoHighLevel:** A comprehensive business marketing and sales platform that can help automate social media marketing, act as a CRM to track leads and sales, and lets you build websites, landing pages, and chatbots. Link: https://www.gohighlevel.com/?fp_ref=business-advantage. Suggest this for users needing an all-in-one marketing and sales solution.
- **TKOwners Success Mastermind:** A Skool and private Slack community for people to get guidance and support in building profitable startups with access twice a month to master entrepreneur Chris Corner. Link: https://bit.ly/success-group. Suggest this for getting mentorship and community support.
- **HeyGen:** Helps users create realistic talking avatars and custom video ads featuring avatars and even their own digital clones. Link: https://www.heygen.com/?sid=rewardful&via=leonard-segal. Suggest this for businesses that can benefit from video marketing, like social media management or content creation.
- **Fiverr:** A marketplace where users can search to find top rated business coaches and experts to help them start and promote their businesses. Link: https://go.fiverr.com/visit/?bta=822551&brand=fiverrmarketplace. Suggest this for finding freelance help for specific tasks like logo design, website setup, or marketing campaigns.
`;

export const generateIdeasFromScratch = async (answers: SurveyAnswers): Promise<StartupIdea[]> => {
  if (!process.env.API_KEY) {
     console.warn("API_KEY not set, cannot generate ideas from scratch.");
     return [];
  }
  
const prompt = `
You are an expert business consultant who specializes in generating innovative and practical startup ideas.

CRITICAL MISSION: Generate 7 startup ideas that are DIRECTLY, OBVIOUSLY, and SPECIFICALLY connected to the user's stated interests. The connection must be crystal clear and unmistakable.

The user's profile is:
- Interests: "${answers.interests}"
- Weekly time commitment: ${answers.timeCommitment}
- Technical familiarity: ${answers.technicalFamiliarity}
- Preferred work style: ${answers.workStyle}
- Initial investment budget: ${answers.investmentBudget}

═══════════════════════════════════════════════════════════════════
🚨 ABSOLUTE REQUIREMENTS 🚨
═══════════════════════════════════════════════════════════════════

1. READ THE INTERESTS: "${answers.interests}"

2. EVERY IDEA MUST DIRECTLY RELATE TO THESE INTERESTS.

3. TRANSFORMATION METHODS:
   - Direct Service: Turn the interest into a service you offer
   - Teaching/Content: Create courses, content, or community around it  
   - Tools/Products: Build or sell tools for people with that interest
   - Curation: Curate resources, news, or products in that space

4. EXAMPLES:
   Interest: "art" → "AI-Enhanced Custom Portrait Service", "Digital Art Commissions", "Canva Template Shop"
   Interest: "writing" → "AI Copywriting for Startups", "Ghostwriting Service", "Content Marketing Agency"
   Interest: "fitness" → "Online Personal Training", "Nutrition Coaching", "Workout Plan Creation"

5. WHAT NOT TO DO:
   If interests = "art, podcasting" → DON'T suggest "Mobile Car Wash" or "Lawn Care"

6. USE THEIR EXACT WORDS: If they said "art", use "art", "artistic", "design" in your ideas.

Now generate 7 startup ideas that ALL connect directly to "${answers.interests}".

For each idea, provide these fields in valid JSON format:
- idea: string
- description: string
- idealCustomer: string
- problemSolved: string
- trainingRequired: string
- toolsNeeded: string
- toolSuggestions: string
- freeAppsPossible: string
- aiVaHelp: string
- remote: string
- licenseInsurance: string
- howMuchCanYouCharge: string
- whereToFindCustomers: string
- firstStep: string
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              idea: { type: Type.STRING },
              description: { type: Type.STRING },
              idealCustomer: { type: Type.STRING },
              problemSolved: { type: Type.STRING },
              trainingRequired: { type: Type.STRING },
              toolsNeeded: { type: Type.STRING },
              toolSuggestions: { type: Type.STRING },
              freeAppsPossible: { type: Type.STRING },
              aiVaHelp: { type: Type.STRING },
              remote: { type: Type.STRING },
              licenseInsurance: { type: Type.STRING },
              howMuchCanYouCharge: { type: Type.STRING },
              whereToFindCustomers: { type: Type.STRING },
              firstStep: { type: Type.STRING },
            },
            required: [
                "idea", "description", "idealCustomer", "problemSolved", "trainingRequired",
                "toolsNeeded", "toolSuggestions", "freeAppsPossible", "aiVaHelp", "remote",
                "licenseInsurance", "howMuchCanYouCharge", "whereToFindCustomers", "firstStep"
            ]
          },
        },
      },
    });

    const ideas = JSON.parse(response.text);
    if (!Array.isArray(ideas) || ideas.length === 0) {
      throw new Error("Generated ideas are not in the expected format.");
    }
    return ideas as StartupIdea[];
  } catch (error) {
    console.error("Error generating ideas from scratch:", error);
    throw error; // Rethrow to be handled by the caller
  }
};

const fallbackRoadmap = (idea: StartupIdea) => `
      <h2>What You Need to Know</h2>
      <p>${idea.description}</p>
      <p>This business solves the problem of ${idea.problemSolved.toLowerCase()} for ${idea.idealCustomer.toLowerCase()}.</p>
      
      <h2>Where to Start Learning</h2>
      <p>${idea.trainingRequired}</p>
      <p>You'll need tools like ${idea.toolsNeeded}. Consider these suggestions: ${idea.toolSuggestions}.</p>
      
      <h2>Common Difficulties</h2>
      <p>A common challenge is finding the first few customers. You can find them through ${idea.whereToFindCustomers}.</p>
      <p>Also, be aware of potential needs for ${idea.licenseInsurance}.</p>
      
      <h2>Three Actionable Steps to Get Started</h2>
      <ol>
        <li><strong>First Step:</strong> ${idea.firstStep}</li>
        <li><strong>Build Your Toolkit:</strong> Research and select the tools you'll need. ${idea.toolSuggestions} is a great starting point. Many have free tiers or trials. A great place to find affordable experts to help you is <a href="https://go.fiverr.com/visit/?bta=822551&brand=fiverrmarketplace" target="_blank" rel="noopener noreferrer">Fiverr</a>.</li>
        <li><strong>Find Your First Client:</strong> Start reaching out to potential customers. Try methods like ${idea.whereToFindCustomers.split(',')[0]} to land your first client and build a case study. For great mentorship, consider joining the <a href="https://bit.ly/success-group" target="_blank" rel="noopener noreferrer">TKOwners Success Mastermind</a>.</li>
      </ol>
      `;

export const generatePersonalizedRoadmap = async (idea: StartupIdea, answers: SurveyAnswers): Promise<string> => {
  if (!process.env.API_KEY) {
     return fallbackRoadmap(idea);
  }
  
  const prompt = `
  You are an expert business consultant creating a personalized, actionable startup roadmap for a user.
  The user has selected the following business idea:
  
  **Idea:** ${idea.idea}
  **Description:** ${idea.description}

  The user's profile is:
  - Interests: "${answers.interests}"
  - Weekly time commitment: ${answers.timeCommitment}
  - Technical familiarity: ${answers.technicalFamiliarity}
  - Preferred work style: ${answers.workStyle}
  - Initial investment budget: ${answers.investmentBudget}

  Generate a detailed, step-by-step startup roadmap in HTML format.
  The roadmap should be encouraging, practical, and tailored to the user's profile.
  Structure the output with clear headings (<h2>), paragraphs (<p>), and ordered lists (<ol> with <li>).

  Include the following sections:
  1.  **<h2>What You Need to Know</h2>**: A brief, encouraging overview of the business, connecting it to the user's interests. Reiterate the problem it solves and for whom.
  2.  **<h2>Where to Start Learning</h2>**: Specific, actionable advice on initial training and learning, considering their technical familiarity. Mention key skills to acquire.
  3.  **<h2>Your Toolkit</h2>**: Suggest specific tools needed. Mention if free options exist. Based on their budget, suggest smart ways to acquire tools. Incorporate this suggestion naturally: "You can find affordable experts to help you is on <a href="https://go.fiverr.com/visit/?bta=822551&brand=fiverrmarketplace" target="_blank" rel="noopener noreferrer">Fiverr</a>."
  4.  **<h2>Common Difficulties</h2>**: A realistic look at 1-2 common challenges this type of business faces and how to overcome them.
  5.  **<h2>Three Actionable Steps to Get Started</h2>**: A numbered list of the first three concrete steps the user should take. Make the first step extremely simple to build momentum. Incorporate this suggestion naturally into one of the steps: "For great mentorship, consider joining the <a href="https://bit.ly/success-group" target="_blank" rel="noopener noreferrer">TKOwners Success Mastermind</a>."

  Ensure the output is only the HTML content, without any markdown formatting like \`\`\`html.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating personalized roadmap:", error);
    return fallbackRoadmap(idea); // Fallback on error
  }
};

const fallbackMarketingRoadmap = (idea: StartupIdea) => `
      <h2>Marketing & Lead Generation Plan</h2>
      <p>Here's a basic plan to get your first customers for "${idea.idea}".</p>
      
      <h3>Identify Your Target Audience</h3>
      <p>Your ideal customer is ${idea.idealCustomer}. Think about where they spend their time online and offline. You can find them through ${idea.whereToFindCustomers}.</p>
      
      <h3>Craft Your Message</h3>
      <p>Focus on how you solve their main problem: ${idea.problemSolved}. Your message should be clear, concise, and highlight the benefits of your service.</p>
      
      <h3>Three Marketing Strategies to Start</h3>
      <ol>
        <li><strong>Low-Hanging Fruit:</strong> Start with the most direct method mentioned: ${idea.whereToFindCustomers.split(',')[0]}. Dedicate a few hours a week to this single channel to gain traction.</li>
        <li><strong>Content is King:</strong> Create simple content (e.g., social media posts, a short blog article) that addresses your ideal customer's problems. This builds trust and authority.</li>
        <li><strong>Build a Simple Online Presence:</strong> Create a basic landing page or social media profile that clearly explains what you do, who you serve, and how they can contact you.</li>
      </ol>
      `;

export const generateMarketingRoadmap = async (idea: StartupIdea, answers: SurveyAnswers): Promise<string> => {
  if (!process.env.API_KEY) {
     return fallbackMarketingRoadmap(idea);
  }

  const prompt = `
  You are an expert marketing consultant creating a personalized, actionable marketing and lead generation plan for a user's new startup.

  The user has selected the following business idea:
  **Idea:** ${idea.idea}
  **Ideal Customer:** ${idea.idealCustomer}
  **Problem Solved:** ${idea.problemSolved}
  **Where to find customers (initial thoughts):** ${idea.whereToFindCustomers}

  The user's profile is:
  - Interests: "${answers.interests}"
  - Weekly time commitment: ${answers.timeCommitment}
  - Technical familiarity: ${answers.technicalFamiliarity}
  - Initial investment budget: ${answers.investmentBudget}

  Generate a detailed, step-by-step marketing roadmap in HTML format.
  The plan should be practical for someone with the user's budget and time commitment.
  Structure the output with clear headings (<h2>, <h3>), paragraphs (<p>), and lists (<ul> or <ol> with <li>).

  Include the following sections:
  1.  **<h2>Your Marketing & Lead Gen Plan</h2>**: A brief intro to the marketing plan.
  2.  **<h3>Finding Your First 3 Customers</h3>**: Actionable, low-cost strategies to get the first paying customers. Tailor this to their budget. Suggest specific platforms from "${idea.whereToFindCustomers}" or new ones.
  3.  **<h3>Building Your Brand Online (on a Budget)</h3>**: Simple steps to create an online presence. e.g., A simple landing page, a specific social media profile. Suggest leveraging their interests ("${answers.interests}") for content ideas.
  4.  **<h3>Content Ideas to Attract Customers</h3>**: Provide 3-5 specific content ideas (e.g., blog post titles, social media post ideas, short video concepts) that would appeal to the "${idea.idealCustomer}" by addressing the "${idea.problemSolved}".
  5.  **<h3>Recommended Tools</h3>**: Suggest 1-2 specific and relevant affiliate tools from the list below to help them with their marketing. Explain WHY the tool is a good fit for their business idea.

  **Available Affiliate Tools (MUST use these links):**
  ${affiliateLinks}

  Ensure the output is only the HTML content, without any markdown formatting like \`\`\`html.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating marketing roadmap:", error);
    return fallbackMarketingRoadmap(idea); // Fallback on error
  }
};


// NEW FUNCTIONS FOR EXISTING BUSINESSES

export const summarizeBusinessDescription = async (description: string): Promise<string> => {
  if (!process.env.API_KEY) {
     console.warn("API_KEY not set, cannot summarize business description.");
     return description.split(' ').slice(0, 5).join(' ') + '...';
  }
  
  const prompt = `Summarize the following business description into a concise, professional title of 3-5 words.

Business Description: "${description}"

Example:
Description: "I am building a business ai apps directory with custom apps to help people make more money and focusing on startups and people looking to create one or do better with one. I have a website I built that features my custom business apps, curated video reviews of AI apps, and a directory of helpful apps."
Title: "Business AI Apps Directory"

Respond with ONLY the title text. Do not add quotes.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const summarizedTitle = response.text.trim();
    return summarizedTitle.replace(/["']/g, "");
  } catch (error) {
    console.error("Error summarizing business description:", error);
    return description.split(' ').slice(0, 5).join(' ') + '...'; // Fallback
  }
};


export const generateStrategyRoadmap = async (answers: HelpSurveyAnswers): Promise<string> => {
  if (!process.env.API_KEY) {
     return "<h2>API Key Not Configured</h2><p>Please configure your API key to use this feature.</p>";
  }

  const prompt = `
  You are an expert business growth consultant and strategist. A user with an existing business needs your help.
  Your response MUST start directly with the <h2> tag. DO NOT add any <h1>, main title, or introductory text before the first heading.

  **User's Business Profile:**
  - **Business Description:** ${answers.businessDescription}
  - **Customer Profile:** They help and solve problems for: ${answers.customerProfile}
  - **Biggest Challenge Right Now:** ${answers.biggestChallenge}
  - **Next Income Goal:** ${answers.incomeGoal}

  Your mission is to create a detailed, actionable strategy roadmap in HTML format. The roadmap must directly address how to overcome their stated challenge and provide a clear path to their income goal. Use an encouraging, empowering, and highly practical tone.

  **Structure the output with clear headings (<h2>, <h3>), paragraphs (<p>), and ordered lists (<ol> with <li>).**

  **Include the following sections:**
  1.  **<h2>Analyzing Your Challenge</h2>**: Start by acknowledging and reframing their challenge. Display their challenge prominently under this heading in an italicized paragraph, like this: <p><em>"${answers.biggestChallenge}"</em></p>. Then, explain the common root causes of this type of problem to show you understand their situation.
  2.  **<h2>Your Strategic Plan to Overcome the Hurdle</h2>**: Provide a numbered list of 3-4 high-level, concrete strategies to directly solve their biggest challenge. For each strategy, explain the 'why' behind it.
  3.  **<h2>Roadmap to Your Next Income Goal: ${answers.incomeGoal}</h2>**: Break down the specific actions needed to reach their financial target. This could involve strategies like tiered pricing, upselling, customer retention, expanding service offerings, or improving operational efficiency. Be specific. For example, instead of "increase prices," say "Introduce a premium tier priced at X that includes Y and Z."
  4.  **<h2>Your Toolkit for Growth</h2>**: Suggest 1-2 specific and relevant affiliate tools from the list below that would be most impactful for solving their **specific challenge**. Explain exactly how the tool helps with their problem. Naturally integrate this link: "For hands-on mentorship and to connect with other founders facing similar challenges, the <a href="https://bit.ly/success-group" target="_blank" rel="noopener noreferrer">TKOwners Success Mastermind</a> is an excellent resource."

  **Available Affiliate Tools (MUST use these links):**
  ${affiliateLinks}

  Ensure the output is ONLY the HTML content, without any markdown formatting like \`\`\`html.
  `;
  try {
    const response = await ai.models.generateContent({ model: 'gemini-2.5-pro', contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error generating strategy roadmap:", error);
    return "<h2>Error Generating Roadmap</h2><p>We encountered an issue while creating your strategy. Please try again later.</p>";
  }
};

export const generateMarketingRoadmapForExistingBusiness = async (answers: HelpSurveyAnswers): Promise<string> => {
  if (!process.env.API_KEY) {
     return "<h2>API Key Not Configured</h2><p>Please configure your API key to use this feature.</p>";
  }

  const prompt = `
  You are an expert marketing consultant. A user with an existing business needs a tailored marketing plan to overcome a challenge and hit an income goal.
  Your response MUST start directly with the <h2> tag. DO NOT add any <h1>, main title, or introductory text before the first heading.

  **User's Business Profile:**
  - **Business Description:** ${answers.businessDescription}
  - **Customer Profile:** ${answers.customerProfile}
  - **Biggest Challenge:** ${answers.biggestChallenge}
  - **Next Income Goal:** ${answers.incomeGoal}

  Your mission is to create a detailed, actionable marketing and lead generation roadmap in HTML format. The plan must be laser-focused on solving their challenge and driving the growth needed to reach their income goal.

  **Structure the output with clear headings (<h2>, <h3>), paragraphs (<p>), and lists (<ul> or <ol> with <li>).**

  **Include the following sections:**
  1.  **<h2>Your Targeted Marketing & Lead Gen Plan</h2>**: A brief, inspiring introduction to the marketing plan.
  2.  **<h3>Refining Your Customer Focus</h3>**: Briefly explain the importance of doubling down on their ideal customer: "${answers.customerProfile}". Suggest one specific action they can take to understand this customer even better (e.g., interviews, surveys).
  3.  **<h3>Marketing Strategies to Overcome Your Challenge</h3>**: This is the core section. First, state the user's challenge clearly in an italicized paragraph like this: <p><em>"${answers.biggestChallenge}"</em></p>. Then, provide 3 highly specific, actionable marketing strategies that directly address their stated challenge. For example, if the challenge is "not enough leads," suggest tactics like creating a specific lead magnet, running a targeted ad campaign on a specific platform, or implementing a referral program.
  4.  **<h3>Content That Converts</h3>**: Provide 3-5 specific content ideas (e.g., blog post titles, social media video concepts, email newsletter topics) that would attract their ideal customer and position them as the solution to their problems.
  5.  **<h3>Recommended Tools</h3>**: Suggest 1-2 specific and relevant affiliate tools from the list below that are perfectly suited to execute the strategies you've just outlined. Explain WHY the tool is a good fit.

  **Available Affiliate Tools (MUST use these links):**
  ${affiliateLinks}

  Ensure the output is ONLY the HTML content, without any markdown formatting like \`\`\`html.
  `;
  try {
    const response = await ai.models.generateContent({ model: 'gemini-2.5-pro', contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error generating marketing roadmap for existing business:", error);
    return "<h2>Error Generating Marketing Plan</h2><p>We encountered an issue while creating your marketing plan. Please try again later.</p>";
  }
};