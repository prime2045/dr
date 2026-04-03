const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');

// Загрузка переменных окружения
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Создаем папку для загрузок
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

// Подключение к локальной MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/drivee';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB подключена успешно!');
  console.log(`📊 База данных: ${mongoose.connection.name}`);
  console.log(`🔗 Адрес: ${MONGODB_URI}`);
})
.catch(err => {
  console.error('❌ Ошибка подключения к MongoDB:', err.message);
  console.log('⚠️ Убедитесь, что MongoDB запущена!');
  console.log('💡 Запустите MongoDB командой: mongod');
});

// Определение схем и моделей
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 4 },
  role: { type: String, enum: ['passenger', 'driver'], default: 'passenger' },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  coins: { type: Number, default: 500 },
  gems: { type: Number, default: 50 },
  rides: { type: Number, default: 0 },
  zonesUnlocked: { type: Number, default: 1 },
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
  equipped: {
    frame: { type: String, default: 'default' },
    title: { type: String, default: 'default' },
    background: { type: String, default: 'default' },
    effect: { type: String, default: null },
    sticker: { type: String, default: null },
    color: { type: String, default: 'default' }
  },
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
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now }
});

// Хеширование пароля
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Метод сравнения пароля
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Метод добавления XP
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

const User = mongoose.model('User', UserSchema);

const RideSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  mode: { type: String, enum: ['normal', 'quest', 'explore', 'challenge'], default: 'normal' },
  startAddress: { type: String, default: '' },
  endAddress: { type: String, default: '' },
  distance: { type: Number, default: 0 },
  price: { type: Number, default: 300 },
  xpGained: { type: Number, default: 0 },
  coinsGained: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'accepted', 'completed', 'cancelled'], default: 'pending' },
  isPerfect: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
  completedAt: Date
});

const Ride = mongoose.model('Ride', RideSchema);

// ==================== API МАРШРУТЫ ====================

// Регистрация
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, role } = req.body;
  
  try {
    let user = await User.findOne({ $or: [{ email }, { username }] });
    if (user) {
      return res.status(400).json({ message: 'Пользователь уже существует' });
    }
    
    user = new User({ username, email, password, role });
    await user.save();
    
    const token = jwt.sign({ userId: user._id, username: user.username }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        level: user.level,
        coins: user.coins,
        gems: user.gems
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Вход
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Неверные учетные данные' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Неверные учетные данные' });
    }
    
    user.lastActive = Date.now();
    user.lastLogin = Date.now();
    await user.save();
    
    const token = jwt.sign({ userId: user._id, username: user.username }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        level: user.level,
        xp: user.xp,
        coins: user.coins,
        gems: user.gems,
        rides: user.rides,
        stats: user.stats,
        profile: user.profile,
        cosmetics: user.cosmetics,
        equipped: user.equipped,
        achievements: user.achievements,
        driverInfo: user.driverInfo
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получить текущего пользователя
app.get('/api/auth/me', async (req, res) => {
  const token = req.header('x-auth-token');
  if (!token) {
    return res.status(401).json({ message: 'Нет токена' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      level: user.level,
      xp: user.xp,
      coins: user.coins,
      gems: user.gems,
      rides: user.rides,
      stats: user.stats,
      profile: user.profile,
      cosmetics: user.cosmetics,
      equipped: user.equipped,
      achievements: user.achievements,
      driverInfo: user.driverInfo
    });
  } catch (error) {
    res.status(401).json({ message: 'Неверный токен' });
  }
});

// Получить топ игроков
app.get('/api/leaderboard', async (req, res) => {
  try {
    const leaders = await User.find()
      .sort({ level: -1, xp: -1 })
      .limit(20)
      .select('username level xp rides role');
    
    res.json(leaders);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновить профиль
app.put('/api/profile', async (req, res) => {
  const token = req.header('x-auth-token');
  const { bio, telegram, discord, instagram, favoriteCar, location } = req.body;
  
  if (!token) {
    return res.status(401).json({ message: 'Нет токена' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(decoded.userId);
    
    if (bio !== undefined) user.profile.bio = bio.slice(0, 150);
    if (telegram !== undefined) user.profile.socialLinks.telegram = telegram;
    if (discord !== undefined) user.profile.socialLinks.discord = discord;
    if (instagram !== undefined) user.profile.socialLinks.instagram = instagram;
    if (favoriteCar !== undefined) user.profile.favoriteCar = favoriteCar;
    if (location !== undefined) user.profile.location = location;
    
    await user.save();
    res.json({ success: true, profile: user.profile });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Отдать статику для фронтенда
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`📱 Откройте в браузере: http://localhost:${PORT}`);
  console.log(`\n📊 Статус MongoDB: ${mongoose.connection.readyState === 1 ? '✅ ПОДКЛЮЧЕНА' : '❌ НЕ ПОДКЛЮЧЕНА'}`);
  console.log(`💡 Для просмотра базы откройте MongoDB Compass и подключитесь к: mongodb://localhost:27017\n`);
});