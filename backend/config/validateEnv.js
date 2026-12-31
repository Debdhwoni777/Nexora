
const validateEnv = () => {
  const requiredVariables = [
    'MONGO_URI',
    'JWT_SECRET',
  ];

  const missingVariables = requiredVariables.filter(
    (key) => !process.env[key] || !process.env[key].trim()
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(', ')}`
    );
  }

  console.log('Required environment variables validated.');

  const optionalGroups = {
    Cloudinary: [
      'CLOUDINARY_CLOUD_NAME',
      'CLOUDINARY_API_KEY',
      'CLOUDINARY_API_SECRET'
    ],
    Gmail: [
      'GMAIL_USER',
      'GMAIL_PASS'
    ],
    Razorpay: [
      'RAZORPAY_KEY_ID',
      'RAZORPAY_KEY_SECRET'
    ]
  };

  for (const [service, variables] of Object.entries(optionalGroups)) {
    const configured = variables.every(
      (key) => process.env[key]?.trim()
    );

    const partiallyConfigured = variables.some(
      (key) => process.env[key]?.trim()
    );

    if (configured) {
      console.log(`${service}: Configuration detected.`);
    } else if (partiallyConfigured) {
      console.warn(`${service}: Configuration is incomplete.`);
    } else {
      console.log(`${service}: Not configured (optional).`);
    }
  }
};

module.exports = validateEnv;
