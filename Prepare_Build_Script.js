const fs = require('fs');
const path = require('path');

// Array of modules with their paths
const modules = [
  { name: 'auth', path: 'auth' },
 
  { name: 'mes', path: 'mes' },
  { name: 'container', path: 'container' }
];

// Function to generate package.json scripts
function generateScripts() {
  const packageJsonPath = path.join(__dirname, 'package.json');
  let packageJson;

  // Read existing package.json
  try {
    packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  } catch (error) {
    console.error('Error reading package.json:', error);
    return;
  }

  // Preserve only the prepare script and remove others for regeneration
  const prepareScript = packageJson.scripts?.prepare;
  const serveScript = packageJson.scripts?.serve;

  packageJson.scripts = prepareScript ? { prepare: prepareScript, serve: serveScript } : {};

  // Add clean script
  packageJson.scripts.clean = 'rimraf build';

  // Generate build and copy scripts for each module
  const buildCommands = [];
  const copyCommands = [];

  modules.forEach(module => {
    // Add build script
    packageJson.scripts[`build:${module.name}`] = `cd ${module.path} && npm run build`;
    buildCommands.push(`npm run build:${module.name}`);

    // Add copy script
    const destination = module.name === 'container' 
      ? 'build' 
      : `build/mfp/${module.name}`;
    packageJson.scripts[`copy:${module.name}`] = `cpx "${module.path}/dist/**/*" ${destination}`;
    copyCommands.push(`npm run copy:${module.name}`);
  });

   // Add web.config copy command to dist/build folder
  const webConfigCopyCommand = 'cpx "web.config" build/';

  // Generate build:all script
  packageJson.scripts['build:all'] = [
    'npm run clean',
    ...buildCommands,
    ...copyCommands,
    webConfigCopyCommand
  ].join(' && ');

  // Write updated package.json
  try {
    fs.writeFileSync(
      packageJsonPath,
      JSON.stringify(packageJson, null, 2),
      'utf8'
    );
    console.log('Successfully updated package.json with dynamic scripts');
  } catch (error) {
    console.error('Error writing package.json:', error);
  }
}

// Execute the script
generateScripts();