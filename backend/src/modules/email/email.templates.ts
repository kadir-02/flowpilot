export const welcomeEmailTemplate = (name: string) => ({
  subject: "Welcome to FlowPilot!",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
      <h2>Welcome to FlowPilot, ${name}!</h2>
      <p>Your account has been created successfully.</p>
      <p>You can now add your website and start monitoring its performance.</p>
      <p>Thanks for joining FlowPilot!</p>
    </div>
  `,
  text: `Welcome to FlowPilot, ${name}! Your account has been created successfully.`,
});

export const auditCompletedEmailTemplate = (
  name: string,
  websiteName: string,
  score: number,
) => ({
  subject: `Your website audit is complete - ${websiteName}`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
      <h2>Hello ${name},</h2>
      <p>Your website audit for <strong>${websiteName}</strong> is complete.</p>
      <h1>Overall Score: ${score}/100</h1>
      <p>Log in to FlowPilot to view the complete report and recommendations.</p>
    </div>
  `,
  text: `Hello ${name}, your audit for ${websiteName} is complete. Overall score: ${score}/100.`,
});

export const paymentSuccessEmailTemplate = (
  name: string,
  planName: string,
  amount: number,
) => ({
  subject: "Your FlowPilot payment was successful",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
      <h2>Payment successful, ${name}!</h2>
      <p>Your <strong>${planName}</strong> subscription is now active.</p>
      <p>Amount paid: ₹${amount}</p>
      <p>Thank you for choosing FlowPilot.</p>
    </div>
  `,
  text: `Payment successful, ${name}. Your ${planName} subscription is active. Amount paid: ₹${amount}.`,
});

export const passwordResetEmailTemplate = (name: string, otp: string) => ({
  subject: "FlowPilot Password Reset OTP",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
      <h2>Password Reset Request</h2>
      <p>Hello ${name},</p>
      <p>Your FlowPilot password reset OTP is:</p>
      <h1 style="letter-spacing: 5px;">${otp}</h1>
      <p>This OTP expires in 5 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `,
  text: `Hello ${name}, your FlowPilot password reset OTP is ${otp}. It expires in 5 minutes.`,
});

export const subscriptionCancellationEmailTemplate = (
  name: string,
  planName: string,
  endDate: string,
) => ({
  subject: "FlowPilot subscription cancellation scheduled",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
      <h2>Hello ${name},</h2>
      <p>Your <strong>${planName}</strong> subscription cancellation has been scheduled.</p>
      <p>You can continue using your subscription until <strong>${endDate}</strong>.</p>
      <p>Thank you for using FlowPilot!</p>
    </div>
  `,
  text: `Hello ${name}, your ${planName} subscription will end on ${endDate}.`,
});
