// Simple test to verify the system setup
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Resume Shortlisting System Setup...\n');

// Check if all required files exist
const requiredFiles = [
  'package.json',
  'server/package.json',
  'client/package.json',
  'server/index.js',
  'server/.env',
  'client/src/App.js',
  'client/src/index.js'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Check if directories exist
const requiredDirs = [
  'server',
  'client',
  'client/src',
  'client/src/components',
  'client/src/pages',
  'client/src/contexts',
  'client/src/styles',
  'server/models',
  'server/routes',
  'server/middleware',
  'server/utils'
];

console.log('\n📁 Checking directories...');
requiredDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`✅ ${dir}/`);
  } else {
    console.log(`❌ ${dir}/ - MISSING`);
    allFilesExist = false;
  }
});

// Check package.json scripts
console.log('\n📋 Checking package.json scripts...');
try {
  const rootPackage = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const requiredScripts = ['dev', 'server', 'client', 'install-all'];
  
  requiredScripts.forEach(script => {
    if (rootPackage.scripts && rootPackage.scripts[script]) {
      console.log(`✅ Script '${script}' exists`);
    } else {
      console.log(`❌ Script '${script}' - MISSING`);
      allFilesExist = false;
    }
  });
} catch (error) {
  console.log('❌ Error reading package.json');
  allFilesExist = false;
}

console.log('\n' + '='.repeat(50));

if (allFilesExist) {
  console.log('🎉 All checks passed! The system is ready to run.');
  console.log('\nTo start the application:');
  console.log('1. Make sure MongoDB is running');
  console.log('2. Run: npm run dev');
  console.log('3. Or run: ./start.sh');
  console.log('\nAccess the app at:');
  console.log('- Frontend: http://localhost:3000');
  console.log('- Backend: http://localhost:5000');
} else {
  console.log('❌ Some files or directories are missing. Please check the setup.');
}

console.log('\n📚 For detailed instructions, see README.md');