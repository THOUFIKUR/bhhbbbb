const fs = require('fs');
const path = require('path');

// Create necessary directories
const directories = [
  'backend/uploads/menu',
  'backend/uploads/settings',
  'backend/database'
];

directories.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`Created directory: ${dir}`);
  } else {
    console.log(`Directory already exists: ${dir}`);
  }
});

// Check if .env exists, if not copy from example
const envPath = path.join(__dirname, 'backend', '.env');
const envExamplePath = path.join(__dirname, 'backend', '.env.example');

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, envPath);
  console.log('Created .env file from .env.example');
  console.log('⚠️  Please edit backend/.env and set your JWT_SECRET!');
} else if (fs.existsSync(envPath)) {
  console.log('✅ .env file already exists');
}

console.log('\n✅ Setup complete!');
console.log('\nNext steps:');
console.log('1. Edit backend/.env and set JWT_SECRET');
console.log('2. Run: npm install');
console.log('3. Run: cd frontend && npm install && cd ..');
console.log('4. Run: npm run dev');

