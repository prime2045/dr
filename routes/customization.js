const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// КАТАЛОГ КОСМЕТИЧЕСКИХ ПРЕДМЕТОВ
const COSMETICS_CATALOG = {
  avatars: [
    { id: 'default_car', name: 'Стандарт', icon: '🚗', rarity: 'common', price: 0, gemsPrice: 0 },
    { id: 'sports_car', name: 'Спорткар', icon: '🏎️', rarity: 'rare', price: 500, gemsPrice: 50 },
    { id: 'muscle_car', name: 'Маслкар', icon: '🔥', rarity: 'epic', price: 1200, gemsPrice: 120 },
    { id: 'electric_car', name: 'Электрокар', icon: '⚡', rarity: 'rare', price: 800, gemsPrice: 80 },
    { id: 'retro_car', name: 'Ретро', icon: '🕰️', rarity: 'epic', price: 1500, gemsPrice: 150 },
    { id: 'taxi_custom', name: 'VIP Такси', icon: '🚕', rarity: 'legendary', price: 3000, gemsPrice: 300 },
    { id: 'monster_truck', name: 'Монстр-трак', icon: '🦖', rarity: 'legendary', price: 5000, gemsPrice: 500 },
    { id: 'f1_car', name: 'Формула-1', icon: '🏁', rarity: 'mythic', price: 10000, gemsPrice: 1000 }
  ],
  frames: [
    { id: 'default', name: 'Стандартная', style: 'simple', rarity: 'common', price: 0, gemsPrice: 0 },
    { id: 'golden', name: 'Золотая', style: 'gold', rarity: 'epic', price: 800, gemsPrice: 80 },
    { id: 'diamond', name: 'Бриллиантовая', style: 'diamond', rarity: 'legendary', price: 2000, gemsPrice: 200 },
    { id: 'neon', name: 'Неоновая', style: 'neon', rarity: 'rare', price: 400, gemsPrice: 40 },
    { id: 'glowing', name: 'Светящаяся', style: 'glow', rarity: 'epic', price: 1000, gemsPrice: 100 },
    { id: 'rainbow', name: 'Радужная', style: 'rainbow', rarity: 'mythic', price: 5000, gemsPrice: 500 }
  ],
  titles: [
    { id: 'default', name: 'Новичок', text: 'Новичок', rarity: 'common', requirement: { level: 1 }, price: 0 },
    { id: 'eco_driver', name: 'Эко-водитель', text: '🌿 Эко-водитель', rarity: 'common', requirement: { rides: 10 }, price: 0 },
    { id: 'speed_demon', name: 'Демон скорости', text: '⚡ Демон скорости', rarity: 'rare', requirement: { perfectRides: 50 }, price: 500 },
    { id: 'night_rider', name: 'Ночной странник', text: '🌙 Ночной странник', rarity: 'rare', requirement: { nightRides: 30 }, price: 400 },
    { id: 'legend', name: 'Легенда', text: '👑 Легенда', rarity: 'legendary', requirement: { level: 50 }, price: 3000 },
    { id: 'explorer', name: 'Исследователь', text: '🗺️ Исследователь', rarity: 'epic', requirement: { zonesUnlocked: 12 }, price: 1500 },
    { id: 'millionaire', name: 'Миллионер', text: '💰 Миллионер', rarity: 'legendary', requirement: { coins: 100000 }, price: 5000 },
    { id: 'friend_finder', name: 'Друг', text: '🤝 Друг', rarity: 'common', requirement: { friendsInvited: 5 }, price: 0 }
  ],
  backgrounds: [
    { id: 'default', name: 'Стандартный', gradient: 'linear-gradient(135deg, #1F2937, #111827)', rarity: 'common', price: 0 },
    { id: 'forest', name: 'Лесной', gradient: 'linear-gradient(135deg, #10B981, #059669)', rarity: 'rare', price: 300 },
    { id: 'ocean', name: 'Океан', gradient: 'linear-gradient(135deg, #3B82F6, #1E40AF)', rarity: 'rare', price: 300 },
    { id: 'sunset', name: 'Закат', gradient: 'linear-gradient(135deg, #F59E0B, #DC2626)', rarity: 'epic', price: 600 },
    { id: 'midnight', name: 'Полночь', gradient: 'linear-gradient(135deg, #6366F1, #A855F7)', rarity: 'epic', price: 600 },
    { id: 'cosmic', name: 'Космос', gradient: 'linear-gradient(135deg, #8B5CF6, #EC4899)', rarity: 'legendary', price: 1500 }
  ],
  effects: [
    { id: 'sparks', name: 'Искры', animation: 'sparks', rarity: 'rare', price: 400 },
    { id: 'flames', name: 'Пламя', animation: 'flames', rarity: 'epic', price: 800 },
    { id: 'rainbow_trail', name: 'Радужный след', animation: 'rainbow', rarity: 'legendary', price: 2000 },
    { id: 'stardust', name: 'Звездная пыль', animation: 'stardust', rarity: 'mythic', price: 4000 },
    { id: 'hearts', name: 'Сердечки', animation: 'hearts', rarity: 'rare', price: 300 }
  ],
  stickers: [
    { id: 'flame', name: 'Пламя', icon: '🔥', rarity: 'common', price: 100 },
    { id: 'lightning', name: 'Молния', icon: '⚡', rarity: 'common', price: 100 },
    { id: 'skull', name: 'Череп', icon: '💀', rarity: 'rare', price: 250 },
    { id: 'crown', name: 'Корона', icon: '👑', rarity: 'epic', price: 500 },
    { id: 'dragon', name: 'Дракон', icon: '🐉', rarity: 'legendary', price: 1000 }
  ],
  colors: [
    { id: 'default', name: 'Стандартный', color: '#6B7280', rarity: 'common', price: 0 },
    { id: 'red', name: 'Красный', color: '#EF4444', rarity: 'common', price: 150 },
    { id: 'blue', name: 'Синий', color: '#3B82F6', rarity: 'common', price: 150 },
    { id: 'green', name: 'Зеленый', color: '#10B981', rarity: 'common', price: 150 },
    { id: 'gold', name: 'Золотой', color: '#F59E0B', rarity: 'epic', price: 800 },
    { id: 'purple', name: 'Фиолетовый', color: '#A855F7', rarity: 'rare', price: 400 },
    { id: 'rainbow', name: 'Радужный', color: 'linear-gradient(90deg, red, orange, yellow, green, blue, indigo, violet)', rarity: 'legendary', price: 2000 }
  ]
};

// Получить каталог предметов
router.get('/catalog', auth, async (req, res) => {
  try {
    res.json(COSMETICS_CATALOG);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить инвентарь игрока
router.get('/inventory', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('cosmetics equipped');
    res.json({
      cosmetics: user.cosmetics,
      equipped: user.equipped
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Купить предмет
router.post('/buy', auth, async (req, res) => {
  const { category, itemId, useGems = false } = req.body;
  
  const categoryMap = {
    'avatar': COSMETICS_CATALOG.avatars,
    'frame': COSMETICS_CATALOG.frames,
    'title': COSMETICS_CATALOG.titles,
    'background': COSMETICS_CATALOG.backgrounds,
    'effect': COSMETICS_CATALOG.effects,
    'sticker': COSMETICS_CATALOG.stickers,
    'color': COSMETICS_CATALOG.colors
  };
  
  const items = categoryMap[category];
  if (!items) {
    return res.status(400).json({ message: 'Неверная категория' });
  }
  
  const item = items.find(i => i.id === itemId);
  if (!item) {
    return res.status(400).json({ message: 'Предмет не найден' });
  }
  
  try {
    const user = await User.findById(req.user.userId);
    
    // Проверка, есть ли уже предмет
    const collection = {
      avatar: 'ownedAvatars',
      frame: 'ownedFrames',
      title: 'ownedTitles',
      background: 'ownedBackgrounds',
      effect: 'ownedEffects',
      sticker: 'ownedStickers',
      color: 'ownedColors'
    }[category];
    
    const alreadyOwned = user.cosmetics[collection].some(i => i.id === itemId);
    if (alreadyOwned) {
      return res.status(400).json({ message: 'Предмет уже куплен' });
    }
    
    // Проверка требований
    if (item.requirement) {
      if (item.requirement.level && user.level < item.requirement.level) {
        return res.status(400).json({ message: `Требуется ${item.requirement.level} уровень` });
      }
      if (item.requirement.rides && user.rides < item.requirement.rides) {
        return res.status(400).json({ message: `Требуется ${item.requirement.rides} поездок` });
      }
      if (item.requirement.perfectRides && user.stats.perfectRides < item.requirement.perfectRides) {
        return res.status(400).json({ message: `Требуется ${item.requirement.perfectRides} идеальных поездок` });
      }
      if (item.requirement.zonesUnlocked && user.zonesUnlocked < item.requirement.zonesUnlocked) {
        return res.status(400).json({ message: `Требуется открыть ${item.requirement.zonesUnlocked} зон` });
      }
    }
    
    const price = useGems ? item.gemsPrice : item.price;
    if (!useGems && user.coins < price) {
      return res.status(400).json({ message: 'Недостаточно монет' });
    }
    if (useGems && user.gems < price) {
      return res.status(400).json({ message: 'Недостаточно гемов' });
    }
    
    // Списание валюты
    if (useGems) {
      user.gems -= price;
    } else {
      user.coins -= price;
    }
    
    // Добавление предмета
    user.addCosmetic(category, {
      id: item.id,
      name: item.name,
      icon: item.icon,
      style: item.style,
      text: item.text,
      gradient: item.gradient,
      animation: item.animation,
      color: item.color,
      rarity: item.rarity
    });
    
    await user.save();
    
    res.json({
      success: true,
      message: `Приобретен ${item.name}`,
      coins: user.coins,
      gems: user.gems
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Экипировать предмет
router.post('/equip', auth, async (req, res) => {
  const { category, itemId } = req.body;
  
  try {
    const user = await User.findById(req.user.userId);
    const success = user.equipItem(category, itemId);
    
    if (success) {
      await user.save();
      res.json({ success: true, equipped: user.equipped });
    } else {
      res.status(400).json({ message: 'Предмет не найден в инвентаре' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновить профиль (био, соцсети)
router.put('/profile', auth, async (req, res) => {
  const { bio, telegram, discord, instagram, favoriteCar } = req.body;
  
  try {
    const user = await User.findById(req.user.userId);
    
    if (bio !== undefined) user.profile.bio = bio.slice(0, 150);
    if (telegram !== undefined) user.profile.socialLinks.telegram = telegram;
    if (discord !== undefined) user.profile.socialLinks.discord = discord;
    if (instagram !== undefined) user.profile.socialLinks.instagram = instagram;
    if (favoriteCar !== undefined) user.profile.favoriteCar = favoriteCar;
    
    await user.save();
    res.json({ success: true, profile: user.profile });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить профиль другого игрока
router.get('/player/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select(
      'username level xp rides profile equipped cosmetics stats'
    );
    
    if (!user) {
      return res.status(404).json({ message: 'Игрок не найден' });
    }
    
    // Получаем названия экипированных предметов
    const getItemName = (category, id) => {
      const items = COSMETICS_CATALOG[category + 's'];
      const item = items?.find(i => i.id === id);
      return item?.name || 'Стандартный';
    };
    
    res.json({
      username: user.username,
      level: user.level,
      xp: user.xp,
      rides: user.rides,
      profile: user.profile,
      equipped: {
        avatar: getItemName('avatar', user.equipped.avatar),
        frame: getItemName('frame', user.equipped.frame),
        title: getItemName('title', user.equipped.title),
        background: getItemName('background', user.equipped.background)
      },
      stats: user.stats
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Система жалоб
router.post('/report/:userId', auth, async (req, res) => {
  const { reason } = req.body;
  const reportedUserId = req.params.userId;
  
  try {
    const reporter = await User.findById(req.user.userId);
    const reported = await User.findById(reportedUserId);
    
    if (!reported) {
      return res.status(404).json({ message: 'Игрок не найден' });
    }
    
    if (reportedUserId === req.user.userId) {
      return res.status(400).json({ message: 'Нельзя жаловаться на себя' });
    }
    
    // Проверка на повторную жалобу
    const alreadyReported = reported.moderation.reports.some(
      r => r.reportedBy === req.user.userId
    );
    
    if (alreadyReported) {
      return res.status(400).json({ message: 'Вы уже жаловались на этого игрока' });
    }
    
    reported.moderation.reportCount++;
    reported.moderation.reports.push({
      reason,
      date: new Date(),
      reportedBy: req.user.userId
    });
    
    // Автоматическая модерация при 5+ жалобах
    if (reported.moderation.reportCount >= 5) {
      reported.moderation.warningCount++;
      reported.moderation.warnings.push({
        reason: `Множественные жалобы (${reported.moderation.reportCount})`,
        date: new Date(),
        moderator: 'system'
      });
    }
    
    await reported.save();
    
    res.json({ success: true, message: 'Жалоба отправлена' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;