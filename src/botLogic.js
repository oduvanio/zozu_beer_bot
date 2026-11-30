import { getDistillationLogic } from './distillation.js';

export function getBotReply(inputData, userState) {
  const text = typeof inputData === 'string' ? inputData.toLowerCase() : '';

  if (text === '/start' || text === 'привет') {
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
        keyboard: [
          [{text: 'Рассчитать объем голов при второй перегонке'}, {text: 'Узнать объемную долю спирта по показаниям рефрактометра'}]
        ],
        inline_keyboard: [
          [
            {text: 'Разбавить сырец до нужного градуса', callback_data: JSON.stringify({ action: 'start_dilution', label: 'Разбавить сырец' })},
            { text: 'Вернутся в начало', callback_data: '/start' }
          ]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      },
      newState: userState,
    };
  }

  if (text === 'пиво') {
    return {
      replyText: 'Хорошо, ты выбрал пиво. Вот что я пока могу тебе предложить по этой теме.',
      dbText: 'Выбрано меню пиво',
      keyboard: {
        keyboard: [
          [{text: 'Посмотреть основные температурные паузы и их время'}, {text: 'Посмотреть рецепты уже сваренного ранее пива'}]
        ],
        inline_keyboard: [
          [{ text: 'Вернутся в начало', callback_data: '/start' }]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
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