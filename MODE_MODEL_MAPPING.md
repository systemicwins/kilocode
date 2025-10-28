# Mode-to-Model Mapping Feature

This document describes the mode-to-model mapping functionality implemented in KiloCode, which allows automatic model selection based on the current mode.

## Overview

The mode-to-model mapping feature allows users to associate specific AI models with different modes in KiloCode. When switching modes or creating tasks, the system will automatically select the appropriate model based on the configured mappings.

## Configuration Files

The system follows this precedence order for configuration files:

1. **Project-level**: `.kilocodemodes` in the current project directory
2. **User-level**: `~/.kilocode/kilocodemodes` for user defaults
3. **System-wide**: System-wide configuration (fallback)

## Configuration Format

The `.kilocodemodes` files use YAML format with the following structure:

```yaml
# Custom modes (optional)
customModes:
  - slug: "mode-slug"
    name: "Display Name"
    role: "System role description"
    groups: ["read", "write", "browser"]

# Mode-to-model mapping
modes:
  mode-slug:
    model: "provider/model-name"
```

### Example Configuration

```yaml
# Custom modes
customModes:
  - slug: "code-review"
    name: "Code Review"
    role: "You are an expert code reviewer focused on finding bugs and security issues."
    groups: ["read", "write", "browser"]

# Mode-to-model mapping
modes:
  code-review:
    model: "anthropic/claude-3-5-sonnet-20241022"
  documentation:
    model: "openai/gpt-4o-mini"
  plan:
    model: "anthropic/claude-3-5-sonnet-20241022"
```

## Implementation Details

### Core Components

1. **CustomModesManager**: Handles loading and parsing of `.kilocodemodes` files with proper precedence
2. **ProviderSettingsManager**: Integrates mode-to-model mapping with existing API configuration system
3. **ClineProvider**: Uses mode-to-model mapping when switching modes and creating tasks

### Precedence Logic

The system loads configurations in this order:

1. **Project `.kilocodemodes`**: If present in current workspace, takes highest precedence
2. **User `~/.kilocode/kilocodemodes`**: User's default configuration
3. **System-wide**: Built-in fallback configuration

### Integration Points

#### Mode Switching
When a user switches modes:
1. Check for mode-to-model mapping
2. If mapping exists, find API configuration with that model
3. Activate the matching configuration
4. Fall back to existing mode API config if no mapping found

#### Task Creation
When creating a new task:
1. Check current mode for model mapping
2. Update API configuration with mapped model if found
3. Use existing configuration if no mapping

## Usage Examples

### Project-Specific Configuration
Create a `.kilocodemodes` file in your project root:

```yaml
modes:
  code-review:
    model: "anthropic/claude-3-5-sonnet-20241022"
  testing:
    model: "openai/gpt-4o"
```

### User-Level Defaults
Create `~/.kilocode/kilocodemodes` for your personal preferences:

```yaml
modes:
  code:
    model: "anthropic/claude-3-5-sonnet-20241022"
  ask:
    model: "openai/gpt-4o-mini"
```

## Model Identifiers

Model identifiers should use the format `provider/model-name`:

- `anthropic/claude-3-5-sonnet-20241022`
- `openai/gpt-4o`
- `openai/gpt-4o-mini`
- `google/gemini-pro`
- etc.

## Error Handling

- If a mapped model is not found in any available API configuration, the system logs an error and falls back to existing behavior
- Invalid YAML configurations are logged and ignored
- Missing files are silently skipped (except for system-wide which must exist)

## Migration

Existing mode API configurations are preserved and take precedence when:
- No mode-to-model mapping is found
- The mapped model doesn't match any available configuration

## Testing

To test the implementation:

1. Create a `.kilocodemodes` file with mode mappings
2. Switch between modes in the KiloCode interface
3. Verify that the correct model is selected in the API configuration
4. Create new tasks and confirm the appropriate model is used

## Files Modified

- `src/core/config/CustomModesManager.ts`: Added mode-to-model mapping support
- `src/core/config/ProviderSettingsManager.ts`: Added `getModelForMode` method
- `src/core/webview/ClineProvider.ts`: Integrated mapping in `handleModeSwitch` and `createTask`

## Backward Compatibility

This feature is fully backward compatible:
- Existing configurations continue to work unchanged
- No mode-to-model mapping behaves exactly as before
- All existing API methods and interfaces are preserved