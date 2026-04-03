const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 4
  },
  role: {
    type: String,
    enum: ['passenger', 'driver'],
    default: 'passenger'
  },
  
  // Основная статистика
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  coins: { type: Number, default: 500 },
  gems: { type: Number, default: 50 },
  rides: { type: Number, default: 0 },
  zonesUnlocked: { type: Number, default: 1 },
  
  // Информация о водителе
  driverInfo: {
    carModel: { type: String, default: '' },
    carNumber: { type: String, default: '' },
    carColor: { type: String, default: '' },
    rating: { type: Number, default: 5.0 },
    reviews: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    totalEarnings: { type: Number, default: 0 },
    ordersCompleted: { type: Number, default: 0 }
  },
  
  // Профиль пользователя
  profile: {
    avatar: { type: String, default: '🚗' },
    avatarType: { type: String, default: 'emoji' },
    avatarImage: { type: String, default: '' },
    bio: { type: String, maxlength: 150, default: '' },
    socialLinks: {
      telegram: { type: String, default: '' },
      discord: { type: String, default: '' },
      instagram: { type: String, default: '' }
    },
    favoriteCar: { type: String, default: '' },
    location: { type: String, default: '' }
  },
  
  // Косметика
  cosmetics: {
    ownedFrames: [{
      id: String,
      name: String,
      style: String,
      rarity: String,
      acquiredAt: { type: Date, default: Date.now }
    }],
    ownedTitles: [{
      id: String,
      name: String,
      text: String,
      rarity: String,
      acquiredAt: { type: Date, default: Date.now }
    }],
    ownedBackgrounds: [{
      id: String,
      name: String,
      gradient: String,
      rarity: String,
      acquiredAt: { type: Date, default: Date.now }
    }],
    ownedEffects: [{
      id: String,
      name: String,
      animation: String,
      rarity: String,
      acquiredAt: { type: Date, default: Date.now }
    }],
    ownedStickers: [{
      id: String,
      name: String,
      icon: String,
      rarity: String,
      acquiredAt: { type: Date, default: Date.now }
    }],
    ownedColors: [{
      id: String,
      name: String,
      color: String,
      rarity: String,
      acquiredAt: { type: Date, default: Date.now }
    }],
    ownedMerch: [{
      id: String,
      name: String,
      icon: String,
      purchasedAt: { type: Date, default: Date.now }
    }]
  },
  
  // Экипированные предметы
  equipped: {
    frame: { type: String, default: 'default' },
    title: { type: String, default: 'default' },
    background: { type: String, default: 'default' },
    effect: { type: String, default: null },
    sticker: { type: String, default: null },
    color: { type: String, default: 'default' }
  },
  
  // Детальная статистика
  stats: {
    totalDistance: { type: Number, default: 0 },
    perfectRides: { type: Number, default: 0 },
    nightRides: { type: Number, default: 0 },
    gamesPlayed: { type: Number, default: 0 },
    itemsPurchased: { type: Number, default: 0 },
    morningRides: { type: Number, default: 0 },
    weekendRides: { type: Number, default: 0 },
    challengeRides: { type: Number, default: 0 }
  },
  
  // Достижения
  achievements: [{
    id: String,
    name: String,
    description: String,
    icon: String,
    unlockedAt: Date,
    progress: Number,
    maxProgress: Number
  }],
  
  achievementRewardsReceived: [String],
  
  // Временные метки
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now }
});

// Хеширование пароля перед сохранением
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Сравнение пароля
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Добавление косметического предмета
UserSchema.methods.addCosmetic = function(category, item) {
  const categoryMap = {
    'frame': 'ownedFrames',
    'title': 'ownedTitles',
    'background': 'ownedBackgrounds',
    'effect': 'ownedEffects',
    'sticker': 'ownedStickers',
    'color': 'ownedColors'
  };
  const collection = categoryMap[category];
  if (!collection) return false;
  const exists = this.cosmetics[collection].some(i => i.id === item.id);
  if (!exists) {
    this.cosmetics[collection].push({ ...item, acquiredAt: new Date() });
    return true;
  }
  return false;
};

// Экипировка предмета
UserSchema.methods.equipItem = function(category, itemId) {
  const categoryMap = {
    'frame': 'ownedFrames',
    'title': 'ownedTitles',
    'background': 'ownedBackgrounds',
    'effect': 'ownedEffects',
    'sticker': 'ownedStickers',
    'color': 'ownedColors'
  };
  const collection = categoryMap[category];
  if (!collection) return false;
  const owns = this.cosmetics[collection].some(i => i.id === itemId);
  if (owns || itemId === 'default') {
    this.equipped[category] = itemId;
    return true;
  }
  return false;
};

// Добавление XP и проверка уровня
UserSchema.methods.addXP = function(amount) {
  this.xp += amount;
  let leveledUp = false;
  const getXpCap = (level) => Math.floor(300 + (level - 1) * 80);
  
  while (this.xp >= getXpCap(this.level)) {
    this.xp -= getXpCap(this.level);
    this.level++;
    this.coins += 100;
    this.gems += 10;
    leveledUp = true;
  }
  
  return leveledUp;
};

module.exports = mongoose.model('User', UserSchema);