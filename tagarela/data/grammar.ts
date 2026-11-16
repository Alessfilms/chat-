import type { GrammarTopic } from '@/types/content';

export const GRAMMAR: Record<string, GrammarTopic> = {
  greetings: {
    id: 'greetings',
    title: 'Cumprimentos',
    summary: '“Hello” é neutro e serve para tudo. “Hi” é mais informal, para amigos.',
    points: [
      'Good morning → até o meio-dia.',
      'Good night → só para despedidas à noite (para chegar, use “Good evening”).',
      '“How are you?” é uma pergunta de cortesia: responda curto e devolva a pergunta.',
    ],
    examples: [
      { en: 'Hello, how are you?', pt: 'Olá, como vai você?' },
      { en: 'Hi! Nice to meet you.', pt: 'Oi! Prazer em conhecer você.' },
    ],
    tip: 'Sorria ao falar “Hi!” — a entonação sobe no final.',
  },
  to_be: {
    id: 'to_be',
    title: 'Verbo “to be”',
    summary: '“To be” significa ser ou estar. Com “I”, usamos “am” — que quase sempre vira “I’m”.',
    points: ['I am → I’m', 'You are → You’re', 'It is → It’s'],
    examples: [
      { en: "I'm from Brazil.", pt: 'Eu sou do Brasil.' },
      { en: "I'm fine, thank you.", pt: 'Estou bem, obrigado.' },
      { en: "I'm lost.", pt: 'Estou perdido.' },
    ],
    tip: 'Na fala, “I’m” soa como “aim”.',
  },
  questions: {
    id: 'questions',
    title: 'Perguntas com Wh-',
    summary: 'Perguntas começam com a palavra interrogativa e o verbo vem antes do sujeito.',
    points: ['Where → onde', 'How much → quanto (preço)', 'What → o que / qual'],
    examples: [
      { en: 'Where are you from?', pt: 'De onde você é?' },
      { en: 'How much is it?', pt: 'Quanto custa?' },
      { en: 'Where is the station?', pt: 'Onde fica a estação?' },
    ],
  },
  articles: {
    id: 'articles',
    title: 'Artigos: a / an / the',
    summary: '“A” e “an” equivalem a “um/uma”. “The” equivale a “o/a/os/as”.',
    points: [
      'Use “a” antes de som de consoante: a burger.',
      'Use “an” antes de som de vogal: an orange juice.',
      '“The” fala de algo específico: the bill (a conta da sua mesa).',
    ],
    examples: [
      { en: 'A burger, please.', pt: 'Um hambúrguer, por favor.' },
      { en: 'The bill, please.', pt: 'A conta, por favor.' },
    ],
    tip: 'Água (water) não leva “a”: dizemos “some water”.',
  },
  would_like: {
    id: 'would_like',
    title: 'Pedidos educados',
    summary: '“I’d like…” (= I would like) é a forma mais educada de pedir algo. “Can I have…?” também funciona bem.',
    points: ['I’d like + coisa', 'Can I have + coisa?', 'Can I + verbo? → pedir permissão'],
    examples: [
      { en: "I'd like a coffee.", pt: 'Eu gostaria de um café.' },
      { en: 'Can I have some water?', pt: 'Pode me dar um pouco de água?' },
      { en: 'Can I pay by card?', pt: 'Posso pagar com cartão?' },
    ],
  },
  polite: {
    id: 'polite',
    title: 'Palavras mágicas',
    summary: '“Please”, “thank you” e “excuse me” abrem portas em qualquer país.',
    points: ['Please vai no fim do pedido.', 'Excuse me → para chamar a atenção de alguém.', 'Have a nice day! → despedida simpática.'],
    examples: [
      { en: 'One ticket, please.', pt: 'Um bilhete, por favor.' },
      { en: 'Excuse me, can you help me?', pt: 'Com licença, você pode me ajudar?' },
    ],
  },
  directions: {
    id: 'directions',
    title: 'Dando direções',
    summary: 'Para orientar alguém, usamos o verbo no início da frase (imperativo), sem sujeito.',
    points: ['Turn left / right → vire à esquerda / direita', 'Go straight ahead → siga em frente', 'at the corner → na esquina'],
    examples: [
      { en: 'Turn left at the corner.', pt: 'Vire à esquerda na esquina.' },
      { en: 'Go straight ahead.', pt: 'Siga em frente.' },
    ],
  },
};
