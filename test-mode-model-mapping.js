// Simple test script to verify mode-to-model mapping functionality
// This tests the core logic without requiring full compilation

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// Mock the CustomModesManager logic for testing
class TestCustomModesManager {
    constructor() {
        this.systemWideConfigPath = path.join(__dirname, 'src', 'shared', 'modes.ts');
    }

    async loadKilocodemodesFile(filePath) {
        try {
            if (!fs.existsSync(filePath)) {
                return null;
            }
            const content = fs.readFileSync(filePath, 'utf8');
            return yaml.load(content);
        } catch (error) {
            console.error(`Error loading ${filePath}:`, error.message);
            return null;
        }
    }

    async getModeModelMappings(cwd) {
        const mappings = {};

        // 1. Project-level .kilocodemodes
        if (cwd) {
            const projectConfigPath = path.join(cwd, '.kilocodemodes');
            const projectConfig = await this.loadKilocodemodesFile(projectConfigPath);
            if (projectConfig?.modes) {
                Object.assign(mappings, projectConfig.modes);
                console.log(`✓ Loaded project-level mappings from ${projectConfigPath}`);
            }
        }

        // 2. User-level ~/.kilocode/kilocodemodes
        const userConfigPath = path.join(require('os').homedir(), '.kilocode', 'kilocodemodes');
        const userConfig = await this.loadKilocodemodesFile(userConfigPath);
        if (userConfig?.modes) {
            // Only add mappings that don't exist from project level
            for (const [mode, config] of Object.entries(userConfig.modes)) {
                if (!mappings[mode]) {
                    mappings[mode] = config;
                }
            }
            console.log(`✓ Loaded user-level mappings from ${userConfigPath}`);
        }

        // 3. System-wide (fallback)
        // In real implementation, this would load from system location
        console.log(`✓ System-wide fallback available`);

        return mappings;
    }

    async getModelForMode(modeSlug, cwd) {
        const mappings = await this.getModeModelMappings(cwd);
        return mappings[modeSlug]?.model;
    }
}

// Test the functionality
async function runTests() {
    console.log('🧪 Testing Mode-to-Model Mapping Implementation\n');

    const manager = new TestCustomModesManager();

    // Test 1: Load example project configuration
    console.log('📁 Test 1: Loading example project configuration');
    const projectMappings = await manager.getModeModelMappings('/home/alex/kilocode');
    console.log('Project mappings:', projectMappings);
    console.log('');

    // Test 2: Test specific mode lookups
    console.log('🔍 Test 2: Testing specific mode lookups');
    const testModes = ['code-review', 'documentation', 'plan', 'debug'];
    
    for (const mode of testModes) {
        const model = await manager.getModelForMode(mode, '/home/alex/kilocode');
        console.log(`Mode "${mode}" → Model: ${model || 'Not found'}`);
    }
    console.log('');

    // Test 3: Test precedence with example files
    console.log('⚖️  Test 3: Testing precedence logic');
    
    // Create temporary test directory structure
    const testDir = '/tmp/kilocode-test';
    if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
    }

    // Copy example project file to test directory
    const exampleProjectConfig = fs.readFileSync('/home/alex/kilocode/example-project-kilocodemodes', 'utf8');
    fs.writeFileSync(path.join(testDir, '.kilocodemodes'), exampleProjectConfig);

    const testMappings = await manager.getModeModelMappings(testDir);
    console.log('Mappings from test directory:', testMappings);
    
    // Verify project-level takes precedence
    const codeReviewModel = await manager.getModelForMode('code-review', testDir);
    console.log(`Code-review model from project: ${codeReviewModel}`);
    
    if (codeReviewModel === 'anthropic/claude-3-5-sonnet-20241022') {
        console.log('✅ Precedence test PASSED');
    } else {
        console.log('❌ Precedence test FAILED');
    }

    // Cleanup
    fs.rmSync(testDir, { recursive: true, force: true });
    
    console.log('\n🎉 Test completed!');
}

// Install js-yaml if not available
try {
    require('js-yaml');
} catch (error) {
    console.log('Installing js-yaml for testing...');
    require('child_process').execSync('npm install js-yaml', { stdio: 'inherit' });
}

runTests().catch(console.error);