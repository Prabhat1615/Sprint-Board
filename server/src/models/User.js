import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', UserSchema);

export async function ensureAdminUser() {
  const existing = await User.findOne({ username: 'admin' });
  if (!existing) {
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    await User.create({ username: 'admin', password, role: 'admin' });
    console.log('Seeded default admin user (username: admin)');
  }
}
