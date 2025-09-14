import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { BedrockClient } from "@aws-sdk/client-bedrock";

export class BedrockService {
  constructor() {
    this.bedrockClient = null;
    this.bedrockRuntimeClient = null;
    this.modelId = 'anthropic.claude-3-sonnet-20240229-v1:0'; // Using Claude 3 Sonnet
    this.region = 'us-east-1'; // Default region
  }

  initialize(credentials) {
    if (!credentials || !credentials.accessKeyId || !credentials.secretAccessKey) {
      console.error("AWS credentials are required to initialize BedrockService.");
      throw new Error("AWS credentials missing.");
    }

    this.region = credentials.region || this.region;

    this.bedrockClient = new BedrockClient({
      region: this.region,
      credentials: {
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
        sessionToken: credentials.sessionToken,
      },
    });

    this.bedrockRuntimeClient = new BedrockRuntimeClient({
      region: this.region,
      credentials: {
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
        sessionToken: credentials.sessionToken,
      },
    });
    console.log('BedrockService initialized with provided credentials.');
  }

  async processTranscription(transcription) {
    if (!this.bedrockRuntimeClient) {
      throw new Error("Bedrock Runtime Client not initialized. Please set AWS credentials.");
    }

//     const prompt = `You are an AI assistant. Analyze the following transcription and provide:
// 1. A 'cleaned_text' version, correcting any grammar or formatting.
// 2. The main 'intent' of the speaker (e.g., 'ask_question', 'make_request', 'provide_information', 'set_reminder', 'general_conversation').
// 3. Any 'actions' that need to be taken (e.g., 'call_john', 'schedule_meeting', 'send_email').
// 4. A 'confidence' level for your analysis (e.g., 'high', 'medium', 'low').
// 5. A brief 'summary' of the transcription.

// Respond in a JSON format.

// Transcription: "${transcription}"`;

const prompt = `"${transcription}"`;

    const body = JSON.stringify({
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [{ type: "text", text: prompt }],
        },
      ],
    });

    const command = new InvokeModelCommand({
      contentType: "application/json",
      body,
      modelId: this.modelId,
      accept: "application/json",
    });

    try {
      const response = await this.bedrockRuntimeClient.send(command);
      const decodedBody = new TextDecoder().decode(response.body);
      const jsonResponse = JSON.parse(decodedBody);
      console.log("JSON Response:", jsonResponse);
      // // Extract content from Claude 3 response
      const content = jsonResponse.content[0]?.text;
      if (content) {
        // Attempt to parse the content as JSON
        try {
          console.log("Content:", content);
          return content;
        } catch (parseError) {
          console.error("Failed to parse AI response content as JSON:", content, parseError);
          return { error: "AI response not in expected JSON format.", raw_response: content };
        }
      } else {
        return { error: "No content found in AI response.", raw_response: jsonResponse };
      }
    } catch (error) {
      console.error("Error invoking Bedrock model:", error);
      throw error;
    }
  }
}
