const mongoose = require('mongoose');

module.exports = function connectDB() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error('MONGO_URI missing in .env');
        process.exit(1);
    }
    mongoose
        .connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
        .then(() => console.log('MongoDB connected'))
        .catch((err) => {
            console.error('MongoDB connection error:', err.message);
            process.exit(1);
        });
};
