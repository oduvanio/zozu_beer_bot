export function calculateWater(strength, temperature, volume, targetStrength) {
  // нужно корректировку по температуре реализовать, там большая таблица поправок (думаю можно будет создать какую-то Map для быстрой коррекции)

  // TODO: здесь нужно будет прогнать через мапу, чтобы скорректировать спирт в зависимости от полученной температуры сырца, пока оставляем как будто температура 20 градусов
  const strengthCorrection = strength;
  const volumeInMl = volume * 100;
  return Math.ceil(strengthCorrection/targetStrength * volumeInMl - volumeInMl) / 100;
}

export function getDistillationLogic(input, userState) {
  const step = userState.step;
  const text = typeof input === 'string' ? input.trim() : '';

  // Шаг 0: Пользователь нажал кнопку "Разбавить сырец"
  if (input.action === 'start_dilution') {
    return {
      replyText: 'Введи текущую крепость твоего сырца в % (например, 75):',
      dbText: '[Кнопка] Разбавить сырец',
      keyboard: null,
      newState: { step: 'waiting_for_strength' }
    };
  }

  // Шаг 1: Ждем крепость
  if (step === 'waiting_for_strength') {
    const strength = parseFloat(text.replace(',', '.'));
    if (isNaN(strength) || strength <= 0 || strength > 100) {
      return {
        replyText: 'Пожалуйста, введи число от 1 до 100 (например, 75):',
        dbText: `Ошибка ввода крепости: ${text}`,
        keyboard: null,
        newState: userState // не меняем
      };
    }
    return {
      replyText: `Принято: ${strength}%. Теперь введи текущую температуру сырца в градусах цельсия (например, 20):`,
      dbText: `Крепость: ${strength}%`,
      keyboard: null,
      newState: { step: 'waiting_for_temperature', strength }
    };
  }

  // Шаг 2: Ждем температуру сырца
  if (step === 'waiting_for_temperature') {
    const temperature = parseFloat(text);
    if (isNaN(temperature) || temperature <= 0 || temperature > 100) {
      return {
        replyText: 'Пожалуйста, введи число от 1 до 100 (например, 20):',
        dbText: `Ошибка ввода температуры: ${text}`,
        keyboard: null,
        newState: userState // не меняем
      };
    }
    return {
      replyText: `Принято: температура сырца ${temperature} градусов. Теперь введи текущий объем сырца в литрах (например, 10.5):`,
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
      replyText: `Принято: объем сырца ${volume} литров. Теперь введи крепость, которую хочешь получить (например, 40):`,
      dbText: `Объем сырца: ${volume}`,
      keyboard: null,
      newState: { step: 'waiting_for_target_strength', strength: userState.strength, temperature: userState.temperature, volume }
    };
  }

  // Шаг 4: Ждем целевую крепость, считаем, показываем результат
  if (step === 'waiting_for_target_strength') {
    const targetStrength = parseFloat(text);
    if (isNaN(targetStrength) || targetStrength <= 0) {
      return {
        replyText: 'Пожалуйста, введи положительное число (например, 40):',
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
      replyText: `Чтобы разбавить ${volume} л сырца крепостью ${strength}% до ${targetStrength}%, тебе нужно добавить **${water} л воды**. 🧪`,
      dbText: `Расчет: ${volume}л крепостью ${strength}% разбавлен до ${targetStrength}%. Воды: ${water}л`,
      keyboard: {
        keyboard: [[{ text: 'Самогон' }]],
        resize_keyboard: true
      },
      newState: { step: 'idle' } // сбрасываем
    };
  }

  return null; // Если состояние idle и нет совпадений
}