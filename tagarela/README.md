# Tagarela — inglês gamificado (Expo + React Native)

App mobile de aprendizado de inglês para falantes de português, com personagens 2D originais,
exercícios de fala com reconhecimento de voz, gamificação e progresso offline.

## Rodando

```bash
npm install
npx expo run:ios        # development build (necessário para o microfone/reconhecimento)
npx expo run:android
npm run web             # prévia no navegador (Chrome tem reconhecimento de voz)
```

> O reconhecimento de voz usa `expo-speech-recognition`, um módulo nativo: **não funciona no Expo Go**.
> No Expo Go o app mostra uma mensagem clara de indisponibilidade e permite pular o exercício —
> nada é simulado. Para builds na nuvem: `npx eas-cli@latest build --profile development`.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint (config Expo + regras do React Compiler) |
| `npm test` | Testes da lógica (pronúncia, motor de lições, XP, sequência, revisão) |
| `npm run gen:sounds` | Regera os efeitos sonoros originais em `assets/sounds` |

## Arquitetura

```
app/                 rotas (Expo Router): splash, onboarding, (tabs)/home|map|words|profile,
                     lesson/[id], lesson/result, live/, grammar, settings, achievements…
components/ui/       design system: Pressable3D, PrimaryButton, IconButton, ProgressBar,
                     SpeechBubble, MicrophoneButton, XPBadge, StreakCounter, BottomNavigation…
components/characters/  rig 2D em SVG (Lia, Davi, Noa e o mascote Piu) com expressões,
                     piscar, fala e gestos animados — trocar por PNG/SVG/Rive em CharacterAvatar
components/lessons/  os 5 exercícios + folha de feedback + ilustrações de vocabulário
features/            lógica pura (sem React): pronúncia, motor de lições, gamificação, revisão
hooks/               useSpeechRecognition, useTts, useLayout (responsivo), useReduceMotion…
services/            TTS, efeitos sonoros/hápticos, reconhecimento de voz, sync (Supabase)
stores/              Zustand + AsyncStorage (progresso persistente)
data/                capítulos, palavras, gramática, cenários da prática ao vivo, medalhas
theme/               cores, tipografia (Fredoka), espaçamentos
```

## Supabase (opcional)

O app funciona 100% offline. Para sincronizar o progresso, crie a tabela de `supabase/schema.sql`
e defina `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (veja `.env.example`).
A sincronização usa a API REST, sem dependências nativas extras.
