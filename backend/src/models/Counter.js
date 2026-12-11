import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    key: {
      type: String,
      required: true,
      default: 'application',
    },
    seq: {
      type: Number,
      default: 0,
    },
  },
  {
    collection: 'Counters',
  }
);

counterSchema.index({ user: 1, key: 1 }, { unique: true });

counterSchema.statics.getNextApplicationId = async function (userId) {
  const counter = await this.findOneAndUpdate(
    { user: userId, key: 'application' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `JOB-${String(counter.seq).padStart(4, '0')}`;
};

const Counter = mongoose.model('Counter', counterSchema);
export default Counter;
