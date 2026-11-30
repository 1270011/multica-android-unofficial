// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ConfigContext } from "expo/config";
import createConfig from "./app.config";

afterEach(() => vi.unstubAllEnvs());

describe("app configuration", () => {
  // Upstream additionally asserts the installed expo-modules-core ships the
  // SDK 57 scene runtime (`SceneGeometry.keyWindow()`); this fork pins SDK 55
  // and does not carry that assertion.

  it.each([
    [undefined, "Multica (Unofficial Dev)", "net.recordingbeats.multica.unofficial.dev"],
    ["development", "Multica (Unofficial Dev)", "net.recordingbeats.multica.unofficial.dev"],
    ["staging", "Multica (Unofficial Staging)", "net.recordingbeats.multica.unofficial.staging"],
    ["production", "Multica (Unofficial)", "net.recordingbeats.multica.unofficial"],
  ])("keeps the fork identity for %s", (env, name, bundleIdentifier) => {
    vi.stubEnv("APP_ENV", env);
    vi.stubEnv("EXPO_BUNDLE_IDENTIFIER_DEV", undefined);
    vi.stubEnv("EXPO_BUNDLE_IDENTIFIER_STAGING", undefined);
    vi.stubEnv("EXPO_BUNDLE_IDENTIFIER_PROD", undefined);
    const config = createConfig({ config: {} } as ConfigContext);

    expect(config.name).toBe(name);
    expect(config.ios?.bundleIdentifier).toBe(bundleIdentifier);
    expect(config.scheme).toBe("multica");
    expect(config.plugins).toContainEqual([
      "expo-build-properties",
      { ios: { buildReactNativeFromSource: true } },
    ]);
  });

  it.each([
    ["development", "com.example.multica.dev"],
    ["staging", "com.example.multica.staging"],
    ["production", "com.example.multica"],
  ])("preserves signing overrides for %s", (env, bundleIdentifier) => {
    vi.stubEnv("APP_ENV", env);
    vi.stubEnv("EXPO_BUNDLE_IDENTIFIER_DEV", "com.example.multica.dev");
    vi.stubEnv("EXPO_BUNDLE_IDENTIFIER_STAGING", "com.example.multica.staging");
    vi.stubEnv("EXPO_BUNDLE_IDENTIFIER_PROD", "com.example.multica");
    vi.stubEnv("EXPO_APPLE_TEAM_ID", "ABCDE12345");

    const config = createConfig({ config: {} } as ConfigContext);
    expect(config.ios).toMatchObject({ bundleIdentifier, appleTeamId: "ABCDE12345" });
    expect(config.scheme).toBe("multica");
  });
});
