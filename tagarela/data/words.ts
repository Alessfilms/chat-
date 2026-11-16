import type { Word } from '@/types/content';

const w = (id: string, en: string, pt: string, extra: Partial<Word> = {}): Word => ({
  id,
  en,
  pt,
  kind: en.trim().split(/\s+/).length > 2 || /[.?!]$/.test(en) ? 'phrase' : 'word',
  ...extra,
});

export const WORDS: Record<string, Word> = Object.fromEntries(
  [
    // Capítulo 1 — Diga olá
    w('hello', 'Hello', 'Olá', { illustration: 'wave', example: { en: 'Hello, Lia!', pt: 'Olá, Lia!' } }),
    w('hi', 'Hi', 'Oi', { illustration: 'chat', example: { en: 'Hi! How are you?', pt: 'Oi! Como vai?' } }),
    w('good_morning', 'Good morning', 'Bom dia', { illustration: 'sun', example: { en: 'Good morning, everyone!', pt: 'Bom dia, pessoal!' } }),
    w('good_night', 'Good night', 'Boa noite', { illustration: 'moon', example: { en: 'Good night, sleep well.', pt: 'Boa noite, durma bem.' } }),
    w('p_hello_how', 'Hello, how are you?', 'Olá, como vai você?', { grammarId: 'greetings' }),
    w('name', 'Name', 'Nome', { illustration: 'name', example: { en: 'What is your name?', pt: 'Qual é o seu nome?' } }),
    w('friend', 'Friend', 'Amigo', { illustration: 'friend', example: { en: 'She is my friend.', pt: 'Ela é minha amiga.' } }),
    w('p_my_name', 'My name is Lia.', 'Meu nome é Lia.', { grammarId: 'to_be' }),
    w('p_nice_meet', 'Nice to meet you.', 'Prazer em conhecer você.', { grammarId: 'greetings' }),
    w('fine', 'Fine', 'Bem', { illustration: 'star', example: { en: "I'm fine.", pt: 'Estou bem.' } }),
    w('thanks', 'Thank you', 'Obrigado', { illustration: 'heart', example: { en: 'Thank you so much!', pt: 'Muito obrigado!' } }),
    w('p_im_fine', "I'm fine, thank you.", 'Estou bem, obrigado.', { grammarId: 'to_be' }),
    w('p_and_you', 'And you?', 'E você?', { grammarId: 'greetings' }),
    w('country', 'Country', 'País', { illustration: 'globe', example: { en: 'Brazil is a big country.', pt: 'O Brasil é um país grande.' } }),
    w('city', 'City', 'Cidade', { illustration: 'city', example: { en: 'I love this city.', pt: 'Eu amo esta cidade.' } }),
    w('p_from_brazil', "I'm from Brazil.", 'Eu sou do Brasil.', { grammarId: 'to_be' }),
    w('p_where_from', 'Where are you from?', 'De onde você é?', { grammarId: 'questions' }),
    w('goodbye', 'Goodbye', 'Tchau', { illustration: 'wave', example: { en: 'Goodbye, see you soon!', pt: 'Tchau, até breve!' } }),
    w('p_see_tomorrow', 'See you tomorrow!', 'Até amanhã!', { grammarId: 'greetings' }),
    w('p_nice_day', 'Have a nice day!', 'Tenha um bom dia!', { grammarId: 'polite' }),

    // Capítulo 2 — Peça com confiança
    w('burger', 'A burger', 'Um hambúrguer', { illustration: 'burger', example: { en: 'A burger and fries, please.', pt: 'Um hambúrguer e batata frita, por favor.' }, grammarId: 'articles' }),
    w('fries', 'Fries', 'Batata frita', { illustration: 'fries', example: { en: 'Large fries, please.', pt: 'Batata frita grande, por favor.' } }),
    w('soda', 'A soda', 'Um refrigerante', { illustration: 'soda', example: { en: 'A soda with ice.', pt: 'Um refrigerante com gelo.' }, grammarId: 'articles' }),
    w('water', 'Water', 'Água', { illustration: 'water', example: { en: 'Can I have some water?', pt: 'Pode me dar um pouco de água?' } }),
    w('p_burger_please', 'A burger, please.', 'Um hambúrguer, por favor.', { grammarId: 'polite' }),
    w('coffee', 'A coffee', 'Um café', { illustration: 'coffee', example: { en: 'A coffee with milk.', pt: 'Um café com leite.' }, grammarId: 'articles' }),
    w('tea', 'Tea', 'Chá', { illustration: 'tea', example: { en: 'Green tea, please.', pt: 'Chá verde, por favor.' } }),
    w('juice', 'Orange juice', 'Suco de laranja', { illustration: 'juice', example: { en: 'A large orange juice.', pt: 'Um suco de laranja grande.' } }),
    w('p_like_coffee', "I'd like a coffee.", 'Eu gostaria de um café.', { grammarId: 'would_like' }),
    w('p_have_water', 'Can I have some water?', 'Pode me dar um pouco de água?', { grammarId: 'would_like' }),
    w('to_go', 'To go', 'Para viagem', { illustration: 'togo', example: { en: 'Two coffees to go.', pt: 'Dois cafés para viagem.' } }),
    w('here', 'For here', 'Para comer aqui', { illustration: 'coffee', example: { en: 'For here, please.', pt: 'Para comer aqui, por favor.' } }),
    w('p_here_or_go', 'For here or to go?', 'Para comer aqui ou para viagem?', { grammarId: 'questions' }),
    w('p_to_go_please', 'To go, please.', 'Para viagem, por favor.', { grammarId: 'polite' }),
    w('bill', 'The bill', 'A conta', { illustration: 'bill', example: { en: 'The bill, please.', pt: 'A conta, por favor.' }, grammarId: 'articles' }),
    w('card', 'Card', 'Cartão', { illustration: 'card', example: { en: 'I want to pay by card.', pt: 'Quero pagar com cartão.' } }),
    w('p_how_much', 'How much is it?', 'Quanto custa?', { grammarId: 'questions' }),
    w('p_pay_card', 'Can I pay by card?', 'Posso pagar com cartão?', { grammarId: 'would_like' }),
    w('p_delicious', 'Everything was delicious!', 'Estava tudo delicioso!'),

    // Capítulo 3 — Explore a cidade
    w('hotel', 'Hotel', 'Hotel', { illustration: 'hotel', example: { en: 'The hotel is near here.', pt: 'O hotel é perto daqui.' } }),
    w('station', 'Station', 'Estação', { illustration: 'station', example: { en: 'Where is the station?', pt: 'Onde fica a estação?' } }),
    w('p_where_station', 'Where is the station?', 'Onde fica a estação?', { grammarId: 'questions' }),
    w('left', 'Left', 'Esquerda', { illustration: 'left', example: { en: 'Turn left.', pt: 'Vire à esquerda.' } }),
    w('right', 'Right', 'Direita', { illustration: 'right', example: { en: 'Turn right.', pt: 'Vire à direita.' } }),
    w('straight', 'Straight ahead', 'Em frente', { illustration: 'straight', example: { en: 'Go straight ahead.', pt: 'Siga em frente.' } }),
    w('p_turn_left', 'Turn left at the corner.', 'Vire à esquerda na esquina.', { grammarId: 'directions' }),
    w('bus', 'Bus', 'Ônibus', { illustration: 'bus', example: { en: 'I take the bus to work.', pt: 'Eu pego o ônibus para o trabalho.' } }),
    w('taxi', 'Taxi', 'Táxi', { illustration: 'taxi', example: { en: "Let's take a taxi.", pt: 'Vamos pegar um táxi.' } }),
    w('ticket', 'Ticket', 'Bilhete', { illustration: 'ticket', example: { en: 'One ticket, please.', pt: 'Um bilhete, por favor.' } }),
    w('p_one_ticket', 'One ticket, please.', 'Um bilhete, por favor.', { grammarId: 'polite' }),
    w('map', 'Map', 'Mapa', { illustration: 'map', example: { en: 'Do you have a map?', pt: 'Você tem um mapa?' } }),
    w('help', 'Help', 'Ajuda', { illustration: 'help', example: { en: 'I need help.', pt: 'Eu preciso de ajuda.' } }),
    w('p_excuse_help', 'Excuse me, can you help me?', 'Com licença, você pode me ajudar?', { grammarId: 'polite' }),
    w('p_im_lost', "I'm lost.", 'Estou perdido.', { grammarId: 'to_be' }),
  ].map((word) => [word.id, word]),
);

export function getWord(id: string): Word {
  const word = WORDS[id];
  if (!word) throw new Error(`Palavra desconhecida: ${id}`);
  return word;
}
