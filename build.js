const fs = require('fs');
const path = require('path');

const BUILD_DIR = 'build';

const FILES_TO_COPY = [
  'manifest.json',
  'popup.html',
  'popup.css',
  'popup.js',
  'sidepanel.html',
  'sidepanel.css',
  'sidepanel.js',
  'content.js',
  'background.js'
];

const DIRS_TO_COPY = [
  'icons'
];

const FILES_TO_EXCLUDE_IN_DIRS = [
  'generate.html',
  'create_icons.py'
];

function cleanBuildDir() {
  if (fs.existsSync(BUILD_DIR)) {
    fs.rmSync(BUILD_DIR, { recursive: true, force: true });
    console.log('✓ Cleaned build directory');
  }
}

function createBuildDir() {
  fs.mkdirSync(BUILD_DIR, { recursive: true });
  console.log('✓ Created build directory');
}

function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
}

function copyDirectory(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (FILES_TO_EXCLUDE_IN_DIRS.includes(entry.name)) {
      continue;
    }
    
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      copyFile(srcPath, destPath);
    }
  }
}

function build() {
  console.log('🚀 Building Mass Unsubscribe for Gmail...\n');
  
  cleanBuildDir();
  createBuildDir();
  
  console.log('📦 Copying files...');
  FILES_TO_COPY.forEach(file => {
    const src = file;
    const dest = path.join(BUILD_DIR, file);
    
    if (fs.existsSync(src)) {
      copyFile(src, dest);
      console.log(`  ✓ ${file}`);
    } else {
      console.warn(`  ⚠ ${file} not found, skipping`);
    }
  });
  
  console.log('\n📁 Copying directories...');
  DIRS_TO_COPY.forEach(dir => {
    const src = dir;
    const dest = path.join(BUILD_DIR, dir);
    
    if (fs.existsSync(src)) {
      copyDirectory(src, dest);
      console.log(`  ✓ ${dir}/`);
    } else {
      console.warn(`  ⚠ ${dir}/ not found, skipping`);
    }
  });
  
  const manifest = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, 'manifest.json'), 'utf8'));
  console.log(`\n✨ Build complete!`);
  console.log(`📋 Extension: ${manifest.name} v${manifest.version}`);
  console.log(`📂 Output: ./${BUILD_DIR}/`);
  console.log(`\n💡 Next steps:`);
  console.log(`   1. Test: Load the 'build' folder in chrome://extensions/`);
  console.log(`   2. Package: Run 'npm run zip' to create distribution file`);
}

try {
  build();
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}
