
import { ChatStep } from '../types/chat.types';

export const ASSISTANT_PROMPTS: Record<ChatStep, string> = {
  [ChatStep.FIRST_NAME]: "Hello! I'm your assistant. Let's get started. What is your first name?",
  [ChatStep.LAST_NAME]: "Thank you. And what is your last name?",
  [ChatStep.UPLOAD_ID]: "Got it. Now, please upload an image of your ID for verification.",
  [ChatStep.TAKE_SELFIE]: "Great. Finally, please take a selfie using your camera.",
  [ChatStep.COMPLETE]: "I am here to help."
};
