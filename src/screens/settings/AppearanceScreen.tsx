import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TextInput,
} from 'react-native';
import { Image } from 'react-native';
import { Play, Sparkles, RotateCcw, Check, Disc3, ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  AppearanceSettings,
  DEFAULT_APPEARANCE,
  NowPlayingStyleMode,
  resetAppearance,
  setThemeMode,
  ThemeMode,
  updateAppearance,
} from '../../store/slices/settingsSlice';
import databaseService from '../../database/databaseService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import IconGlassButton from '../../components/common/IconGlassButton';
import GlassCard from '../../components/common/GlassCard';
import PrimaryButton from '../../components/common/PrimaryButton';
import GlassButton from '../../components/common/GlassButton';
import SegmentedGlass from '../../components/common/SegmentedGlass';
import WaterButton from '../../components/common/WaterButton';

const SAMPLE_ART = require('../../../Appicon.png');

const NOW_PLAYING_STYLES: {
  key: NowPlayingStyleMode;
  name: string;
  desc: string;
}[] = [
  {
    key: 'classic',
    name: 'Liquid Glass Classic',
    desc: 'Centered rounded art & floating glass panel',
  },
  {
    key: 'fullArtFade',
    name: 'Full Art Fade',
    desc: 'Edge-to-edge art fading smoothly into theme',
  },
  {
    key: 'vinylDisc',
    name: 'Vinyl Disc',
    desc: 'Spinning vinyl record with animated tonearm',
  },
];

const ACCENT_SWATCHES = [
  '#C8FA1E',
  '#FA2D55',
  '#0A84FF',
  '#BF5AF2',
  '#FF375F',
  '#FF9F0A',
  '#30D158',
  '#32ADE6',
  '#FFD60A',
];

export const AppearanceScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, themeMode, appearance } = useTheme();
  const insets = useSafeAreaInsets();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const [hexInput, setHexInput] = useState(appearance.accentColor);

  const patchAppearance = (patch: Partial<AppearanceSettings>) => {
    const next = { ...appearance, ...patch };
    dispatch(updateAppearance(patch));
    databaseService.setSetting('appearance', JSON.stringify(next));
  };

  const handleThemeChange = (mode: ThemeMode) => {
    dispatch(setThemeMode(mode));
    databaseService.setSetting('theme', mode);
  };

  const handleReset = () => {
    dispatch(resetAppearance());
    setHexInput(DEFAULT_APPEARANCE.accentColor);
    databaseService.setSetting('theme', 'system');
    databaseService.setSetting('appearance', JSON.stringify(DEFAULT_APPEARANCE));
  };

  const renderChipRow = <T extends string>(
    options: { key: T; label: string }[],
    selected: T,
    onSelect: (val: T) => void
  ) => (
    <View style={styles.chipRow}>
      {options.map(opt => {
        const active = opt.key === selected;
        return (
          <WaterButton
            key={opt.key}
            onPress={() => onSelect(opt.key)}
            haptic
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.accent : colors.glassFill,
                borderColor: active ? colors.accent : colors.glassBorderDim,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: active ? colors.textPrimary : colors.textSecondary },
              ]}
            >
              {opt.label}
            </Text>
          </WaterButton>
        );
      })}
    </View>
  );

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <StitchTopBar
        title="Settings"
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => {}}
      />

      <View style={styles.subHeader}>
        <View style={styles.subHeaderLeft}>
          <IconGlassButton
            icon={<ChevronLeft size={20} color={colors.textPrimary} />}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Back"
          />
          <Text style={[styles.subHeaderTitle, { color: colors.textPrimary }]}>
            Appearance
          </Text>
        </View>
        <GlassButton onPress={handleReset} style={styles.subHeaderReset}>
          <Text style={[styles.subHeaderResetText, { color: colors.textPrimary }]}>
            Reset
          </Text>
        </GlassButton>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
      >
        {/* Live Preview Card */}
        <GlassCard strong style={styles.previewCard}>
          <View style={styles.previewTop}>
            <View
              style={[
                styles.previewArt,
                {
                  borderRadius: appearance.artworkRadius,
                  backgroundColor: colors.accentSoft,
                },
              ]}
            >
              <Sparkles size={24} color={colors.accent} />
            </View>
            <View style={styles.previewMeta}>
              <Text style={[styles.previewTitle, { color: colors.textPrimary }]}>
                Live Theme Preview
              </Text>
              <Text style={[styles.previewSub, { color: colors.textSecondary }]}>
                {themeMode.toUpperCase()} • {appearance.progressBarStyle.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={[styles.previewTrack, { backgroundColor: colors.playerProgressTrack }]}>
            <View style={[styles.previewFill, { backgroundColor: colors.accent }]} />
          </View>
          <View style={styles.previewBtns}>
            <PrimaryButton
              title="Play"
              icon={<Play size={16} color={colors.textPrimary} fill={colors.textPrimary} />}
              onPress={() => {}}
              style={styles.previewBtn}
            />
            <GlassButton onPress={() => {}} style={styles.previewBtn}>
              <Text style={[styles.previewGlassText, { color: colors.textPrimary }]}>
                Glass
              </Text>
            </GlassButton>
          </View>
        </GlassCard>

        {/* Theme Mode */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            THEME MODE
          </Text>
          <SegmentedGlass<ThemeMode>
            options={[
              { key: 'system', label: 'System' },
              { key: 'light', label: 'Milk White' },
              { key: 'dark', label: 'AMOLED' },
            ]}
            selectedKey={themeMode}
            onSelect={handleThemeChange}
          />
        </View>

        {/* Now Playing Style (3 Live Preview Cards) */}
        <View style={styles.section}>
          <View style={styles.styleHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              NOW PLAYING STYLE
            </Text>
            <GlassButton
              onPress={() => navigation.navigate('Player')}
              style={styles.previewNavBtn}
            >
              <Play size={14} color={colors.accent} fill={colors.accent} />
              <Text style={[styles.previewNavText, { color: colors.accent }]}>
                Preview
              </Text>
            </GlassButton>
          </View>
          <View style={styles.styleCardsCol}>
            {NOW_PLAYING_STYLES.map(item => {
              const selected = appearance.nowPlayingStyle === item.key;
              const artSource = currentSong?.artworkUri
                ? { uri: currentSong.artworkUri }
                : SAMPLE_ART;
              return (
                <WaterButton
                  key={item.key}
                  onPress={() => patchAppearance({ nowPlayingStyle: item.key })}
                  haptic
                  style={[
                    styles.stylePreviewCard,
                    selected ? styles.styleCardSelected : styles.styleCardIdle,
                    {
                      backgroundColor: colors.glassFill,
                      borderColor: selected ? colors.accent : colors.glassBorderLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.miniMock,
                      { backgroundColor: colors.background },
                    ]}
                  >
                    <Image
                      source={artSource}
                      style={
                        item.key === 'fullArtFade'
                          ? styles.miniMockFull
                          : item.key === 'vinylDisc'
                          ? styles.miniMockDisc
                          : styles.miniMockClassic
                      }
                      resizeMode="cover"
                    />
                    {item.key === 'vinylDisc' && (
                      <View
                        style={[
                          styles.miniMockHole,
                          { backgroundColor: colors.background },
                        ]}
                      />
                    )}
                    {item.key === 'classic' && (
                      <Disc3 size={0} color={colors.accent} />
                    )}
                  </View>
                  <View style={styles.styleMeta}>
                    <Text style={[styles.styleName, { color: colors.textPrimary }]}>
                      {item.name}
                    </Text>
                    <Text style={[styles.styleDesc, { color: colors.textSecondary }]}>
                      {item.desc}
                    </Text>
                  </View>
                  {selected && (
                    <View
                      style={[styles.styleCheck, { backgroundColor: colors.accent }]}
                    >
                      <Check size={14} color={colors.textPrimary} />
                    </View>
                  )}
                </WaterButton>
              );
            })}
          </View>
        </View>

        {/* Colors */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            ACCENT & COLORS
          </Text>
          <GlassCard style={styles.cardGroup}>
            <View style={styles.swatchRow}>
              {ACCENT_SWATCHES.map(hex => {
                const selected =
                  !appearance.dynamicAccentEnabled &&
                  appearance.accentColor.toUpperCase() === hex.toUpperCase();
                return (
                  <WaterButton
                    key={hex}
                    onPress={() => {
                      setHexInput(hex);
                      patchAppearance({
                        accentColor: hex,
                        dynamicAccentEnabled: false,
                      });
                    }}
                    haptic
                    style={[
                      styles.swatch,
                      selected ? styles.swatchSelected : styles.swatchIdle,
                      {
                        backgroundColor: hex,
                        borderColor: selected ? colors.textPrimary : colors.glassBorderDim,
                      },
                    ]}
                  >
                    <View />
                  </WaterButton>
                );
              })}
            </View>

            <View style={styles.hexRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Custom Hex
              </Text>
              <TextInput
                value={hexInput}
                onChangeText={val => {
                  setHexInput(val);
                  if (/^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
                    patchAppearance({
                      accentColor: val.trim(),
                      dynamicAccentEnabled: false,
                    });
                  }
                }}
                placeholder="#FA2D55"
                placeholderTextColor={colors.textTertiary}
                maxLength={7}
                autoCapitalize="characters"
                style={[
                  styles.hexInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.glassFill,
                    borderColor: colors.glassBorderDim,
                  },
                ]}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Dynamic Accent from Artwork
              </Text>
              <Switch
                value={appearance.dynamicAccentEnabled}
                onValueChange={val => patchAppearance({ dynamicAccentEnabled: val })}
                trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                thumbColor={colors.textPrimary}
              />
            </View>

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Button Style
            </Text>
            {renderChipRow(
              [
                { key: 'filled', label: 'Filled' },
                { key: 'glass', label: 'Glass' },
                { key: 'gradient', label: 'Gradient' },
              ],
              appearance.buttonStyle,
              buttonStyle => patchAppearance({ buttonStyle })
            )}

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Nav Bar Tint
            </Text>
            {renderChipRow(
              [
                { key: 'glass', label: 'Glass' },
                { key: 'accent', label: 'Accent' },
                { key: 'solid', label: 'Solid' },
              ],
              appearance.navBarColorMode,
              navBarColorMode => patchAppearance({ navBarColorMode })
            )}
          </GlassCard>
        </View>

        {/* Album Art & Background */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            ALBUM ART & BACKGROUND
          </Text>
          <GlassCard style={styles.cardGroup}>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Background Style
            </Text>
            {renderChipRow(
              [
                { key: 'faded', label: 'Faded Art' },
                { key: 'blurred', label: 'Blurred' },
                { key: 'gradient', label: 'Gradient' },
                { key: 'solid', label: 'Solid' },
              ],
              appearance.backgroundStyle,
              backgroundStyle => patchAppearance({ backgroundStyle })
            )}

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Fade Direction
            </Text>
            {renderChipRow(
              [
                { key: 'bottom', label: 'Bottom' },
                { key: 'edges', label: 'Edges' },
                { key: 'fullscreen', label: 'Full' },
              ],
              appearance.fadeDirection,
              fadeDirection => patchAppearance({ fadeDirection })
            )}

            <View style={styles.stepperRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Artwork Radius ({appearance.artworkRadius}px)
              </Text>
              <View style={styles.stepperBtns}>
                <WaterButton
                  onPress={() =>
                    patchAppearance({
                      artworkRadius: Math.max(0, appearance.artworkRadius - 4),
                    })
                  }
                  style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                >
                  <Text style={[styles.stepText, { color: colors.textPrimary }]}>-</Text>
                </WaterButton>
                <WaterButton
                  onPress={() =>
                    patchAppearance({
                      artworkRadius: Math.min(32, appearance.artworkRadius + 4),
                    })
                  }
                  style={[styles.stepBtn, { backgroundColor: colors.glassFillStrong }]}
                >
                  <Text style={[styles.stepText, { color: colors.textPrimary }]}>+</Text>
                </WaterButton>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Layout, Water Flow & Ripples */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            LAYOUT & ANIMATIONS
          </Text>
          <GlassCard style={styles.cardGroup}>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Progress Bar Style
            </Text>
            {renderChipRow(
              [
                { key: 'water', label: 'Water Flow' },
                { key: 'classic', label: 'Classic' },
                { key: 'thin', label: 'Thin' },
              ],
              appearance.progressBarStyle,
              progressBarStyle => patchAppearance({ progressBarStyle })
            )}

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Nav Bar Shape
            </Text>
            {renderChipRow(
              [
                { key: 'capsule', label: 'Capsule' },
                { key: 'bar', label: 'Full Bar' },
              ],
              appearance.navBarStyle,
              navBarStyle => patchAppearance({ navBarStyle })
            )}

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Mini-Player Style
            </Text>
            {renderChipRow(
              [
                { key: 'capsule', label: 'Capsule' },
                { key: 'compact', label: 'Compact' },
              ],
              appearance.miniPlayerStyle,
              miniPlayerStyle => patchAppearance({ miniPlayerStyle })
            )}

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Water Drop Ripple Intensity
            </Text>
            {renderChipRow(
              [
                { key: 'subtle', label: 'Subtle' },
                { key: 'normal', label: 'Normal' },
                { key: 'strong', label: 'Strong' },
              ],
              appearance.waterRippleIntensity,
              waterRippleIntensity => patchAppearance({ waterRippleIntensity })
            )}

            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              Animation Level
            </Text>
            {renderChipRow(
              [
                { key: 'full', label: 'Full' },
                { key: 'reduced', label: 'Reduced' },
                { key: 'off', label: 'Off' },
              ],
              appearance.animations,
              animations => patchAppearance({ animations })
            )}

            <View style={styles.switchRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Water Drop Tap Ripple
              </Text>
              <Switch
                value={appearance.waterRippleEnabled}
                onValueChange={val => patchAppearance({ waterRippleEnabled: val })}
                trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                thumbColor={colors.textPrimary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Nav Bar Labels
              </Text>
              <Switch
                value={appearance.navBarShowLabels}
                onValueChange={val => patchAppearance({ navBarShowLabels: val })}
                trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                thumbColor={colors.textPrimary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Reduce Transparency
              </Text>
              <Switch
                value={appearance.reduceTransparency}
                onValueChange={val => patchAppearance({ reduceTransparency: val })}
                trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                thumbColor={colors.textPrimary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                Haptic Feedback
              </Text>
              <Switch
                value={appearance.hapticsEnabled}
                onValueChange={val => patchAppearance({ hapticsEnabled: val })}
                trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                thumbColor={colors.textPrimary}
              />
            </View>
          </GlassCard>
        </View>

        <GlassButton onPress={handleReset} style={styles.resetBtn}>
          <RotateCcw size={18} color={colors.accent} />
          <Text style={[styles.resetText, { color: colors.accent }]}>
            Reset to Default
          </Text>
        </GlassButton>
      </ScrollView>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  subHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  subHeaderTitle: {
    ...typography.title,
  },
  subHeaderReset: {
    height: 36,
    paddingHorizontal: spacing.md,
  },
  subHeaderResetText: {
    ...typography.caption,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sectionGap,
  },
  previewCard: {
    gap: spacing.md,
  },
  previewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.cardGap,
  },
  previewArt: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewMeta: {
    flex: 1,
  },
  previewTitle: {
    ...typography.headline,
  },
  previewSub: {
    ...typography.caption,
    marginTop: 2,
  },
  previewTrack: {
    height: 8,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  previewFill: {
    width: '62%',
    height: '100%',
    borderRadius: radii.pill,
  },
  previewBtns: {
    flexDirection: 'row',
    gap: spacing.cardGap,
  },
  previewBtn: {
    flex: 1,
    height: 44,
  },
  previewGlassText: {
    ...typography.bodySemibold,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  cardGroup: {
    gap: spacing.md,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
  },
  swatchSelected: {
    borderWidth: 2.5,
  },
  swatchIdle: {
    borderWidth: 1,
  },
  hexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  hexInput: {
    width: 112,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...typography.bodySemibold,
    textAlign: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  rowLabel: {
    ...typography.bodySemibold,
    flex: 1,
  },
  subLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    ...typography.caption,
    fontWeight: '600',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperBtns: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    ...typography.headline,
  },
  resetBtn: {
    justifyContent: 'center',
  },
  resetText: {
    ...typography.bodySemibold,
  },
  styleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewNavBtn: {
    height: 44,
    paddingHorizontal: spacing.md,
  },
  previewNavText: {
    ...typography.caption,
    fontWeight: '700',
  },
  styleCardsCol: {
    gap: spacing.cardGap,
  },
  stylePreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.card,
    padding: spacing.md,
    gap: spacing.cardGap,
  },
  styleCardSelected: {
    borderWidth: 2,
  },
  styleCardIdle: {
    borderWidth: 1,
  },
  miniMock: {
    width: 60,
    height: 72,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  miniMockClassic: {
    width: 42,
    height: 42,
    borderRadius: radii.thumbnail,
  },
  miniMockFull: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.72,
  },
  miniMockDisc: {
    width: 46,
    height: 46,
    borderRadius: radii.pill,
  },
  miniMockHole: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: radii.pill,
  },
  styleMeta: {
    flex: 1,
  },
  styleName: {
    ...typography.headline,
  },
  styleDesc: {
    ...typography.caption,
    marginTop: 2,
  },
  styleCheck: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AppearanceScreen;
