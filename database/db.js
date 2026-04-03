const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    // Не выходим из процесса, чтобы приложение могло работать с localStorage
    console.log('⚠️ Работаем в режиме оффлайн с localStorage');
    return null;
  }
};

module.exports = connectDB;