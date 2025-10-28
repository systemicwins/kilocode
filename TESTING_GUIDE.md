# Testing Mode-to-Model Mapping in VS Code

## Option 1: Build and Install VSIX (Recommended for Testing)

### Prerequisites
You need to install dependencies first. This requires the proper Node version and pnpm.

```bash
cd /home/alex/kilocode

# Install dependencies (this may take a while)
pnpm install

# Build the extension
pnpm run vsix
```

This will create a `.vsix` file in the `dist` directory. Then:

1. In VS Code, press `Ctrl+Shift+P`
2. Type "Install from VSIX"
3. Select the `.vsix` file from `/home/alex/kilocode/dist/`
4. Reload VS Code when prompted

## Option 2: Run in Extension Development Host (Best for Development)

This allows you to test changes without building a VSIX file:

1. **Open the extension project in VS Code:**
   ```bash
   code /home/alex/kilocode
   ```

2. **Install dependencies (if not done):**
   ```bash
   cd /home/alex/kilocode
   pnpm install
   ```

3. **Press F5 or Run > Start Debugging**
   - This opens a new "Extension Development Host" window
   - Your changes are active in this window

4. **Test the mode-to-model mapping:**
   - Create a `.kilocodemodes` file in your test project
   - Switch between modes
   - Verify the model changes automatically

## Option 3: Manual Testing Without Building

If you can't build due to dependency issues, you can still verify the logic:

1. **Check the implementation files are correct:**
   ```bash
   cd /home/alex/kilocode
   node final-test.js
   ```

2. **Review the code changes:**
   - `src/core/config/CustomModesManager.ts` - Mode mapping logic
   - `src/core/config/ProviderSettingsManager.ts` - Provider integration
   - `src/core/webview/ClineProvider.ts` - Mode switching integration

3. **Create example configuration files to prepare:**
   - Copy `example-project-kilocodemodes` to your test project as `.kilocodemodes`
   - Copy `example-user-kilocodemodes` to `~/.kilocode/kilocodemodes`

## Testing the Feature

Once you have the extension running, test it with:

### Test 1: Project-Level Configuration
1. Create `.kilocodemodes` in your project root:
```yaml
modes:
  code:
    model: "anthropic/claude-3-5-sonnet-20241022"
  debug:
    model: "openai/gpt-4o"
```

2. Switch to "Code" mode
3. Verify the model changed to Claude Sonnet

### Test 2: User-Level Configuration
1. Create `~/.kilocode/kilocodemodes`:
```yaml
modes:
  ask:
    model: "openai/gpt-4o-mini"
```

2. In a project without `.kilocodemodes`, switch to "Ask" mode
3. Verify the model changed to GPT-4o-mini

### Test 3: Precedence
1. Have both project and user configs with different models for same mode
2. Project config should take precedence
3. Switch modes to verify

## Troubleshooting

### If pnpm install fails:
- Check Node version: `node --version` (should be 20.19.2)
- Update pnpm: `npm install -g pnpm@latest`
- Clear cache: `pnpm store prune`

### If build fails:
- Try: `pnpm clean && pnpm install && pnpm run vsix`
- Check for TypeScript errors: `pnpm run check-types`

### If extension doesn't load:
- Check VS Code Developer Tools (Help > Toggle Developer Tools)
- Look for errors in the console
- Verify the extension is enabled in Extensions panel

## Quick Verification Without Building

You can verify the implementation is correct by:

```bash
cd /home/alex/kilocode
node final-test.js
```

This should show:
```
🎉 SUCCESS: Mode-to-Model Mapping Implementation Complete!
```

## Next Steps After Testing

1. If everything works, commit your changes
2. Push the branch to GitHub
3. Create a pull request with:
   - Description of the feature
   - Testing instructions
   - Example configuration files

## Files Modified

- `src/core/config/CustomModesManager.ts`
- `src/core/config/ProviderSettingsManager.ts`
- `src/core/webview/ClineProvider.ts`
- `example-project-kilocodemodes` (new)
- `example-user-kilocodemodes` (new)
- `MODE_MODEL_MAPPING.md` (new)