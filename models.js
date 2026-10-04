const { Schema, model } = require('mongoose');
const ref = n => ({ type: Schema.Types.ObjectId, ref: n, required: true });
exports.User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 }
}, { timestamps: true }));
exports.Post = model('Post', new Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  author: ref('User')
}, { timestamps: true }));
exports.Comment = model('Comment', new Schema({
  post: ref('Post'), author: ref('User'), text: { type: String, required: true, trim: true }
}, { timestamps: true }));
