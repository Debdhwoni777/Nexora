
const validateEnv = () => {
  const requiredVariables = [
    'MONGO_URI',
    'JWT_SECRET',
    'FRONTEND_URL'
  ];

  const missingVariables = requiredVariables.filter(
    (key) => !process.env[key] || !process.env[key].trim()
  );

  if (missingVariables.length > 0) {
    console.error('\n❌ Missing required environment variables:');
    missingVariables.forEach((key) => console.error(`- ${key}`));
    process.exit(1);
  }

  console.log('✅ Required environment variables validated.');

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
      (key) => process.env[key] && process.env[key].trim()
    );

    const partiallyConfigured = variables.some(
      (key) => process.env[key] && process.env[key].trim()
    );

    if (partiallyConfigured && !configured) {
      console.warn(`⚠️ ${service}: Configuration is incomplete.`);
    } else if (configured) {
      console.log(`✅ ${service}: Configuration detected.`);
    } else {
      console.log(`ℹ️ ${service}: Not configured (optional).`);
    }
  }
};

module.exports = validateEnv;
