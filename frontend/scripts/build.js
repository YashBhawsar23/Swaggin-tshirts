// Ensure production bundles never publish source maps publicly
process.env.GENERATE_SOURCEMAP = 'false';
require('react-scripts/scripts/build');
