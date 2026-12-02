import { alcoholTable } from './alcohol-table.js';

export function calculateWater(strength, temperature, volume, targetStrength) {
  const strengthCorrection = alcoholTable.get(temperature).get(strength);
  const volumeInMl = volume * 100;
  return Math.ceil(strengthCorrection/targetStrength * volumeInMl - volumeInMl) / 100;
}

export function getDistillationLogic(input, userState) {
  const step = userState.step;
  const text = typeof input === 'string' ? input.trim() : '';

  // Шаг 0: Пользователь нажал кнопку "Разбавить сырец"
  if (input.a === 'dilute') {
    return {
      replyText: 'Введите текущую крепость своего сырца в % (от 4 до 96):',
      dbText: '[Кнопка] Разбавить сырец',
      keyboard: null,
      newState: { step: 'waiting_for_strength' }
    };
  }

  // Шаг 1: Ждем крепость
  if (step === 'waiting_for_strength') {
    const strength = parseFloat(text.replace(',', '.'));
    if (isNaN(strength) || strength < 4 || strength > 96) {
      return {
        replyText: 'Пожалуйста, введи число от 4 до 96 (например, 75):',
        dbText: `Ошибка ввода крепости: ${text}`,
        keyboard: null,
        newState: userState // не меняем
      };
    }
    return {
      replyText: `Принято: ${strength}%. Теперь введите текущую температуру сырца в градусах цельсия (от 11 до 39):`,
      dbText: `Крепость: ${strength}%`,
      keyboard: null,
      newState: { step: 'waiting_for_temperature', strength }
    };
  }

  // Шаг 2: Ждем температуру сырца
  if (step === 'waiting_for_temperature') {
    const temperature = parseFloat(text);
    if (isNaN(temperature) || temperature < 11 || temperature > 39) {
      return {
        replyText: 'Пожалуйста, введи число от 11 до 39 (например, 20):',
        dbText: `Ошибка ввода температуры: ${text}`,
        keyboard: null,
        newState: userState // не меняем
      };
    }
    return {
      replyText: `Принято: температура сырца ${temperature} градусов. Ваша крепость с поправкой по температуре составляет ${alcoholTable.get(temperature).get(userState.strength)}%. Теперь введите текущий объем сырца в литрах (например, 10.5):`,
      dbText: `Температура сырца: ${temperature}`,
      keyboard: null,
      newState: { step: 'waiting_for_volume', strength: userState.strength, temperature }
    };
  }

  // Шаг 3: Ждем объем сырца
  if (step === 'waiting_for_volume') {
    const volume = parseFloat(text.replace(',', '.'));
    if (isNaN(volume) || volume <= 0) {
      return {
        replyText: 'Пожалуйста, введи положительное число (например, 10.5):',
        dbText: `Ошибка ввода объема: ${text}`,
        keyboard: null,
        newState: userState
      };
    }
    return {
      replyText: `Принято: объем сырца ${volume} литров. Текущая крепость с поправкой по температуре составляет ${alcoholTable.get(userState.temperature).get(userState.strength)}%.  Теперь введите крепость, которую хотите получить (от 4 до ${alcoholTable.get(userState.temperature).get(userState.strength)}):`,
      dbText: `Объем сырца: ${volume}`,
      keyboard: null,
      newState: { step: 'waiting_for_target_strength', strength: userState.strength, temperature: userState.temperature, volume }
    };
  }

  // Шаг 4: Ждем целевую крепость, считаем, показываем результат
  if (step === 'waiting_for_target_strength') {
    const targetStrength = parseFloat(text);
    if (isNaN(targetStrength) || targetStrength < 4 || targetStrength > alcoholTable.get(userState.temperature).get(userState.strength)) {
      return {
        replyText: `Пожалуйста, введите положительное число от 4 до ${alcoholTable.get(userState.temperature).get(userState.strength)}:`,
        dbText: `Ошибка ввода целевой крепости: ${text}`,
        keyboard: null,
        newState: userState
      };
    }

    const strength = userState.strength;
    const temperature = userState.temperature;
    const volume = userState.volume;
    const water = calculateWater(strength, temperature, volume, targetStrength);

    // Сбрасываем состояние обратно в idle после завершения
    return {
      replyText: `Чтобы разбавить ${volume} л сырца крепостью ${alcoholTable.get(temperature).get(strength)}% до ${targetStrength}%, тебе нужно добавить **${water} л воды**. 🧪`,
      dbText: `Расчет: ${volume}л крепостью ${alcoholTable.get(temperature).get(strength)}% разбавлен до ${targetStrength}%. Воды: ${water}л`,
      keyboard: {
        keyboard: [[{ text: 'Самогон' }]],
        resize_keyboard: true
      },
      newState: { step: 'idle' } // сбрасываем
    };
  }

  return null; // Если состояние idle и нет совпадений
}