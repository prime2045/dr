const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Ride = require('../models/Ride');

const missions = {
  normal: { xp: 45, coins: 60 },
  quest: { xp: 120, coins: 80 },
  explore: { xp: 100, coins: 90 },
  challenge: { xp: 150, coins: 70 }
};

// Совершить поездку с обновленной статистикой
router.post('/ride', auth, async (req, res) => {
  const { mode, distance = 5 } = req.body;
  
  let mission = missions[mode];
  let gainedXP = mission.xp;
  let gainedCoins = mission.coins;
  let bonusApplied = false;
  let isPerfect = false;
  
  try {
    const user = await User.findById(req.user.userId);
    
    // Бонус за расстояние
    const distanceBonus = Math.floor(distance * 8);
    gainedXP += distanceBonus;
    
    // Специальные механики
    if (mode === 'explore' && user.zonesUnlocked < 12) {
      user.zonesUnlocked++;
      bonusApplied = true;
      if (user.zonesUnlocked === 5) {
        user.coins += 100;
        gainedCoins += 100;
      }
      if (user.zonesUnlocked === 12) {
        user.gems += 50;
        user.achievements.set('Легенда города', true);
      }
    }
    
    // Проверка на идеальную поездку (рандом)
    if (Math.random() > 0.8) {
      isPerfect = true;
      gainedXP += 50;
      gainedCoins += 30;
      user.stats.perfectRides++;
    }
    
    if (mode === 'challenge' && Math.random() > 0.4) {
      gainedXP += 55;
      gainedCoins += 45;
      bonusApplied = true;
    }
    
    if (mode === 'quest' && Math.random() < 0.35) {
      gainedXP += 70;
      gainedCoins += 60;
      bonusApplied = true;
    }
    
    // Ночная поездка (проверка времени)
    const hour = new Date().getHours();
    if (hour >= 22 || hour <= 5) {
      user.stats.nightRides++;
    }
    
    // Обновление статистики
    user.xp += gainedXP;
    user.coins += gainedCoins;
    user.rides++;
    user.stats.totalDistance += distance;
    
    // Проверка уровня
    let levelUp = false;
    const getXpForNextLevel = (level) => Math.floor(300 + (level - 1) * 80);
    
    while (user.xp >= getXpForNextLevel(user.level)) {
      user.xp -= getXpForNextLevel(user.level);
      user.level++;
      levelUp = true;
      user.gems += 20;
      user.stats.achievementsCompleted++;
      
      // Разблокировка титулов за уровень
      if (user.level === 10) {
        user.addCosmetic('title', { id: 'eco_driver', name: 'Эко-водитель', text: '🌿 Эко-водитель', rarity: 'common' });
      }
      if (user.level === 25) {
        user.addCosmetic('title', { id: 'speed_demon', name: 'Демон скорости', text: '⚡ Демон скорости', rarity: 'rare' });
      }
      if (user.level === 50) {
        user.addCosmetic('title', { id: 'legend', name: 'Легенда', text: '👑 Легенда', rarity: 'legendary' });
      }
    }
    
    // Проверка достижений
    if (user.rides >= 5) user.achievements.set('Ночной гонщик', true);
    if (user.rides >= 10) user.achievements.set('Кофейный мастер', true);
    if (user.rides >= 100) user.achievements.set('100 поездок', true);
    if (user.zonesUnlocked >= 3) user.achievements.set('Первооткрыватель', true);
    if (user.stats.perfectRides >= 10) user.achievements.set('Идеальная серия', true);
    
    // Разблокировка новых аватаров за достижения
    if (user.rides === 100 && !user.cosmetics.ownedAvatars.some(a => a.id === 'taxi_custom')) {
      user.addCosmetic('avatar', { id: 'taxi_custom', name: 'VIP Такси', icon: '🚕', rarity: 'legendary' });
    }
    
    await user.save();
    
    // Сохраняем поездку
    const ride = new Ride({
      userId: user._id,
      mode,
      xpGained: gainedXP,
      coinsGained: gainedCoins,
      distance,
      bonusApplied,
      isPerfect
    });
    await ride.save();
    
    res.json({
      success: true,
      gainedXP,
      gainedCoins,
      distanceBonus,
      levelUp,
      isPerfect,
      user: {
        level: user.level,
        xp: user.xp,
        coins: user.coins,
        gems: user.gems,
        rides: user.rides,
        zonesUnlocked: user.zonesUnlocked,
        achievements: Object.fromEntries(user.achievements)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить полную статистику игрока
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('stats rides level xp coins gems achievements');
    
    // Получение позиции в рейтинге
    const position = await User.countDocuments({ xp: { $gt: user.xp } }) + 1;
    
    res.json({
      stats: user.stats,
      rides: user.rides,
      level: user.level,
      xp: user.xp,
      coins: user.coins,
      gems: user.gems,
      achievements: Object.fromEntries(user.achievements),
      rank: position
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;