interface EmailOptions {
  to: string;
  subject: string;
  message: string;
}

export const sendEmail = async ({
  to,
  subject,
  message,
}: EmailOptions): Promise<void> => {
  console.log("\n========== MOCK EMAIL ==========");
  console.log("To:", to);
  console.log("Subject:", subject);
  console.log("Message:", message);
  console.log("================================\n");
};
