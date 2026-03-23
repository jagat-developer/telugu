export const getWelcomeEmail = (name: string) => `
  <h1>Welcome to Canada Telugu Classifieds, ${name}!</h1>
  <p>Your account has been successfully created. We're excited to have you join our community.</p>
  <p><strong>Getting Started:</strong></p>
  <ul>
    <li>Post your first ad for free.</li>
    <li>Connect with the local Telugu community in Canada.</li>
    <li>Browse listings in Housing, Jobs, Events, and more.</li>
  </ul>
  <p><a href="https://canadateluguclassifieds.com/dashboard">Go to your Dashboard</a></p>
`;

export const getAccountBlockedEmail = (name: string, isBlocked: boolean, features: Record<string, boolean>) => {
  if (isBlocked) {
    return `
      <h1>Account Blocked</h1>
      <p>Hello ${name},</p>
      <p>Your account on Canada Telugu Classifieds has been blocked by an administrator.</p>
      <p><strong>Reason:</strong> Violation of our terms of service or posting guidelines.</p>
      <p>During this time, you will not be able to access your account or manage your listings.</p>
      <p>If you believe this is a mistake, please contact our support team.</p>
    `;
  } else {
    // Restricted features
    const restrictedList = Object.keys(features)
      .filter(key => features[key] === false)
      .map(key => `<li>${key.replace(/_/g, ' ')}</li>`)
      .join('');

    return `
      <h1>Account Restriction Notice</h1>
      <p>Hello ${name},</p>
      <p>Some features on your account have been restricted by an administrator.</p>
      <p><strong>Restricted Features:</strong></p>
      <ul>
        ${restrictedList || '<li>General restrictions applied</li>'}
      </ul>
      <p>You can still access other parts of the platform, but the above features are currently disabled for your account.</p>
      <p>Please contact support for more information.</p>
    `;
  }
};

export const getAccountUnblockedEmail = (name: string) => `
  <h1>Account Access Restored</h1>
  <p>Hello ${name},</p>
  <p>Great news! Your account access on Canada Telugu Classifieds has been fully restored.</p>
  <p>You can now log in and use all features of the platform as usual.</p>
  <p><a href="https://canadateluguclassifieds.com/login">Login to your Account</a></p>
`;

export const getAdApprovedEmail = (title: string, id: string) => `
  <h1>Your Ad is Live!</h1>
  <p>Good news! Your ad "<strong>${title}</strong>" has been approved and is now live on Canada Telugu Classifieds.</p>
  <p><a href="https://canadateluguclassifieds.com/product/${id}">View your Ad</a></p>
`;

export const getAdBlockedEmail = (title: string, reason: string) => `
  <h1>Action Required: Your Ad has been Blocked</h1>
  <p>Your ad "<strong>${title}</strong>" has been blocked by an administrator.</p>
  <p><strong>Reason:</strong> ${reason}</p>
  <p>Please review our posting guidelines and update your ad to comply.</p>
  <p><a href="https://canadateluguclassifieds.com/dashboard">Manage your Listings</a></p>
`;

export const getAdExpirationReminderEmail = (title: string, daysRemaining: number) => `
  <h1>Your Ad is Expiring Soon</h1>
  <p>Your ad "<strong>${title}</strong>" will expire in <strong>${daysRemaining} day${daysRemaining === 1 ? '' : 's'}</strong>.</p>
  <p>Would you like to keep it live? You can renew it with just one click.</p>
  <p><a href="https://canadateluguclassifieds.com/dashboard">Renew Ad</a></p>
`;

export const getAdExpiredEmail = (title: string, id: string) => `
  <h1>Your Ad has Expired</h1>
  <p>Your ad "<strong>${title}</strong>" has expired and is no longer visible to users.</p>
  <p>Don't worry! You can repost it instantly from your dashboard.</p>
  <p><a href="https://canadateluguclassifieds.com/post-ad?edit=${id}">Repost Now</a></p>
`;

export const getInquiryEmail = (listingTitle: string, senderName: string, message: string) => `
  <h1>New Inquiry for "${listingTitle}"</h1>
  <p>You have received a new message from <strong>${senderName}</strong>:</p>
  <blockquote style="border-left: 4px solid #ccc; padding-left: 10px; margin: 20px 0;">
    ${message}
  </blockquote>
  <p><a href="https://canadateluguclassifieds.com/messages">Reply to Inquiry</a></p>
`;

export const getPaymentConfirmationEmail = (orderId: string, amount: string, plan: string) => `
  <h1>Payment Confirmation</h1>
  <p>Thank you for your payment of <strong>$${amount}</strong> for the <strong>${plan}</strong>.</p>
  <p>Order ID: ${orderId}</p>
  <p>Your listing has been boosted and is now featured on the homepage.</p>
  <p><a href="https://canadateluguclassifieds.com/dashboard">Go to Dashboard</a></p>
`;
