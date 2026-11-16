import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { colors } from '@/theme';
import { DAILY_GOALS, LANGUAGES } from '@/data/languages';
import { useAppStore, type MotionPreference } from '@/stores/appStore';
import { checkAvailability } from '@/services/speechRecognition';
import { progressRepository } from '@/services/sync';
import { speak } from '@/services/tts';
import type { Strictness } from '@/features/pronunciation/compare';
import { Mascot } from '@/components/characters';
import { ChevronIcon, FlagUS } from '@/components/icons/Icons';
import { AppText, PrimaryButton, Screen, SecondaryButton, Segmented, Sheet, ToggleRow, TopBar } from '@/components/ui';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="overline" color={colors.textMuted} style={styles.sectionTitle}>
        {title}
      </AppText>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Field({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="title">{label}</AppText>
      {description ? (
        <AppText variant="caption" color={colors.textMuted}>
          {description}
        </AppText>
      ) : null}
      <View style={styles.fieldControl}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const settings = useAppStore((s) => s.settings);
  const update = useAppStore((s) => s.updateSettings);
  const dailyGoal = useAppStore((s) => s.dailyGoal);
  const setDailyGoal = useAppStore((s) => s.setDailyGoal);
  const language = useAppStore((s) => s.language);
  const resetProgress = useAppStore((s) => s.resetProgress);
  const syncNow = useAppStore((s) => s.syncNow);
  const syncStatus = useAppStore((s) => s.syncStatus);
  const lastSyncedAt = useAppStore((s) => s.lastSyncedAt);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const recognition = checkAvailability();
  const lang = LANGUAGES.find((l) => l.code === language);

  return (
    <Screen scroll>
      <TopBar title="Configurações" />

      <Section title="IDIOMA">
        <Pressable style={styles.link} onPress={() => router.push({ pathname: '/language', params: { mode: 'settings' } })} accessibilityRole="button">
          <FlagUS size={36} />
          <View style={styles.flex}>
            <AppText variant="title">{lang?.name}</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              Português → {lang?.native}
            </AppText>
          </View>
          <ChevronIcon color={colors.textMuted} />
        </Pressable>
        <Field label="Meta diária">
          <Segmented value={String(dailyGoal)} onChange={(v) => setDailyGoal(Number(v))} options={DAILY_GOALS.map((g) => ({ value: String(g.xp), label: `${g.xp} XP` }))} />
        </Field>
      </Section>

      <Section title="ÁUDIO">
        <ToggleRow label="Efeitos sonoros" description="Sons de acerto, erro e conquistas" value={settings.soundEffects} onChange={(v) => update({ soundEffects: v })} />
        <ToggleRow label="Vibração" description="Resposta tátil nos botões" value={settings.haptics} onChange={(v) => update({ haptics: v })} />
        <ToggleRow label="Tocar áudio automaticamente" description="Ouvir cada palavra ao abrir o exercício" value={settings.autoPlayAudio} onChange={(v) => update({ autoPlayAudio: v })} />
        <Field label="Velocidade da voz">
          <Segmented
            value={settings.speechRate}
            onChange={(v) => {
              update({ speechRate: v });
              setTimeout(() => void speak('This is how I sound.'), 50);
            }}
            options={[
              { value: 'slow', label: 'Devagar' },
              { value: 'normal', label: 'Normal' },
            ]}
          />
        </Field>
      </Section>

      <Section title="PRONÚNCIA">
        <Field label="Exigência da avaliação" description="Quão parecida sua fala precisa ser com a frase.">
          <Segmented<Strictness>
            value={settings.strictness}
            onChange={(v) => update({ strictness: v })}
            options={[
              { value: 'relaxed', label: 'Leve' },
              { value: 'normal', label: 'Normal' },
              { value: 'strict', label: 'Rigorosa' },
            ]}
          />
        </Field>
        <View style={[styles.status, { borderColor: recognition.available ? colors.greenDark : colors.orangeDark }]}>
          <View style={[styles.statusDot, { backgroundColor: recognition.available ? colors.green : colors.orange }]} />
          <AppText variant="caption" color={colors.textMuted} style={styles.flex}>
            {recognition.available ? 'Reconhecimento de voz disponível neste aparelho.' : recognition.message}
          </AppText>
        </View>
      </Section>

      <Section title="ANIMAÇÕES">
        <Field label="Movimento" description="“Sistema” segue a opção de reduzir movimento do aparelho.">
          <Segmented<MotionPreference>
            value={settings.motion}
            onChange={(v) => update({ motion: v })}
            options={[
              { value: 'system', label: 'Sistema' },
              { value: 'reduced', label: 'Reduzido' },
              { value: 'full', label: 'Completo' },
            ]}
          />
        </Field>
      </Section>

      <Section title="PROGRESSO">
        <Field label="Sincronização" description={progressRepository.enabled ? `Conectado: ${progressRepository.name}` : 'Seu progresso fica salvo neste aparelho. Configure o Supabase para sincronizar na nuvem.'}>
          <SecondaryButton
            variant="outline"
            title={syncStatus.state === 'syncing' ? 'Sincronizando…' : 'Sincronizar agora'}
            disabled={!progressRepository.enabled || syncStatus.state === 'syncing'}
            onPress={() => void syncNow()}
          />
          {syncStatus.state === 'error' && progressRepository.enabled ? (
            <AppText variant="caption" color={colors.red}>
              Falhou: {syncStatus.message}
            </AppText>
          ) : lastSyncedAt ? (
            <AppText variant="caption" color={colors.textMuted}>
              Última sincronização: {new Date(lastSyncedAt).toLocaleString('pt-BR')}
            </AppText>
          ) : null}
        </Field>
        <SecondaryButton variant="outline" title={resetDone ? 'Progresso apagado' : 'Apagar meu progresso'} textColor={colors.red} disabled={resetDone} onPress={() => setConfirmReset(true)} />
      </Section>

      <AppText variant="caption" color={colors.textFaint} align="center" style={styles.version}>
        Tagarela {Constants.expoConfig?.version ?? '1.0.0'}
      </AppText>

      <Sheet visible={confirmReset} onClose={() => setConfirmReset(false)}>
        <View style={styles.confirmHead}>
          <Mascot size={80} expression="sad" />
          <View style={styles.flex}>
            <AppText variant="h2">Apagar tudo?</AppText>
            <AppText variant="body" color={colors.textMuted}>
              XP, sequência, lições, palavras e medalhas serão removidos. Isso não pode ser desfeito.
            </AppText>
          </View>
        </View>
        <PrimaryButton
          title="Sim, apagar progresso"
          tone="red"
          onPress={() => {
            resetProgress();
            setConfirmReset(false);
            setResetDone(true);
          }}
        />
        <SecondaryButton variant="outline" title="Cancelar" onPress={() => setConfirmReset(false)} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 20 },
  sectionTitle: { marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: colors.bg2, borderRadius: 22, borderWidth: 2, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 8, gap: 4 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  flex: { flex: 1 },
  field: { paddingVertical: 12, gap: 4 },
  fieldControl: { marginTop: 8, gap: 8 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, borderWidth: 2, marginBottom: 10 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  version: { marginTop: 24 },
  confirmHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },
});
