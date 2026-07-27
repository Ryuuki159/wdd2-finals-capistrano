import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    game_slug: {
      type: String,
      required: true,
      trim: true,
    },
    game_name: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    text: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

reviewSchema.index({ user: 1, game_slug: 1 }, { unique: true });
reviewSchema.index({ game_slug: 1, created_at: -1 });

export default mongoose.model('Review', reviewSchema);
