import type { LiveScenario } from '@/types/content';

export const LIVE_SCENARIOS: LiveScenario[] = [
  {
    id: 'meet',
    chapterId: 'c1',
    title: 'Conhecendo alguém',
    description: 'Apresente-se para a Lia em um evento.',
    character: 'lia',
    characterName: 'Lia',
    turns: [
      { line: "Hi! I'm Lia. What's your name?", linePt: 'Oi! Eu sou a Lia. Qual é o seu nome?', replies: ['My name is {name}.', "I'm {name}."], hintPt: 'Diga o seu nome.' },
      { line: 'Nice to meet you! Where are you from?', linePt: 'Prazer! De onde você é?', replies: ["I'm from Brazil.", 'I am from Brazil.'], hintPt: 'Diga de onde você é.' },
      { line: 'Cool! How are you today?', linePt: 'Legal! Como você está hoje?', replies: ["I'm fine, thank you.", "I'm great, thanks!"], hintPt: 'Diga como você está.' },
    ],
    farewell: 'Great talking to you. See you later!',
  },
  {
    id: 'cafe',
    chapterId: 'c2',
    title: 'No café',
    description: 'Peça um café para o Davi, o barista.',
    character: 'davi',
    characterName: 'Davi',
    turns: [
      { line: 'Hi! What can I get for you?', linePt: 'Oi! O que vai ser?', replies: ["I'd like a coffee, please.", 'A coffee, please.'], hintPt: 'Peça um café.' },
      { line: 'Sure! For here or to go?', linePt: 'Claro! Para comer aqui ou para viagem?', replies: ['To go, please.', 'For here, please.'], hintPt: 'Escolha: aqui ou para viagem.' },
      { line: "That's three dollars.", linePt: 'São três dólares.', replies: ['Can I pay by card?', 'Here you go.'], hintPt: 'Pergunte se pode pagar com cartão.' },
      { line: 'Of course! Here is your coffee.', linePt: 'Claro! Aqui está o seu café.', replies: ['Thank you!', 'Thank you, have a nice day!'], hintPt: 'Agradeça.' },
    ],
    farewell: 'Have a nice day!',
  },
  {
    id: 'lost',
    chapterId: 'c3',
    title: 'Perdido na cidade',
    description: 'Peça ajuda à Noa para achar a estação.',
    character: 'noa',
    characterName: 'Noa',
    turns: [
      { line: 'Hello! Do you need help?', linePt: 'Olá! Você precisa de ajuda?', replies: ["Yes, I'm lost.", 'Excuse me, can you help me?'], hintPt: 'Diga que está perdido.' },
      { line: 'No problem. Where do you want to go?', linePt: 'Sem problemas. Aonde você quer ir?', replies: ['Where is the station?', 'The station, please.'], hintPt: 'Pergunte pela estação.' },
      { line: 'Go straight ahead and turn left at the corner.', linePt: 'Siga em frente e vire à esquerda na esquina.', replies: ['Thank you so much!', 'Thank you!'], hintPt: 'Agradeça.' },
    ],
    farewell: 'You are welcome. Have a nice day!',
  },
];

export function getScenario(id: string) {
  return LIVE_SCENARIOS.find((s) => s.id === id);
}
