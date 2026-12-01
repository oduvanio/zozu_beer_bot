import { getDistillationLogic } from './distillation.js';

export function getBotReply(inputData, userState) {
  const text = typeof inputData === 'string' ? inputData.toLowerCase() : '';

  console.log('input data', inputData);
  console.log('text', text);

  if (inputData === '/start' || (typeof inputData === 'object' && inputData.action === 'start')) {
    return {
      replyText: 'Привет! Я бот, который поможет тебе в варке пива или приготовлении самогона. Выбирай свой путь и мы по шагам пройдем с тобой и всё рассчитаем.',
      dbText: 'Приветствие',
      keyboard: {
        keyboard: [
          [{text: 'Самогон'}, {text: 'Пиво'}]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      },
      newState: { step: 'idle' }
    };
  }

  if (text === 'самогон') {
    return {
      replyText: 'Хорошо, ты выбрал самогон. Вот что я пока могу тебе предложить по этой теме.',
      dbText: 'Выбрано меню самогон',
      keyboard: {
        inline_keyboard: [
          [{ text: 'Разбавить сырец', callback_data: JSON.stringify({ a: 'dilute' }) }],
          [{ text: 'Расчёт голов', callback_data: JSON.stringify({ a: 'heads' }) }],
          [{ text: 'Рефрактометр', callback_data: JSON.stringify({ a: 'refract' }) }],
          [{ text: 'В начало', callback_data: JSON.stringify({ a: 'start' }) }]
        ],
      },
      newState: userState,
    };
  }

  if (text === 'пиво') {
    return {
      replyText: 'Хорошо, ты выбрал пиво. Вот что я пока могу тебе предложить по этой теме.',
      dbText: 'Выбрано меню пиво',
      keyboard: {
        inline_keyboard: [
          [{ text: 'В начало', callback_data: JSON.stringify({ a: 'start' }) }],
          [{ text: 'Температурные паузы', callback_data: JSON.stringify({ a: 'pauses' }) }],
          [{ text: 'Рецепты пива', callback_data: JSON.stringify({ a: 'receptions' }) }]
        ],
      },
      newState: userState,
    };
  }
  
  // 2. Проверяем логику разбавления
  const distLogic = getDistillationLogic(inputData, userState);
  if (distLogic) return distLogic;

  // 3. Эхо для всего остального
  return {
    replyText: `Я не знаю такой команды. Введи /start`,
    dbText: inputData.toString(),
    keyboard: null,
    newState: userState
  };
}