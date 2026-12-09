const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: String,
  description: { type: String, default: '' },
  image: String,
  image_path: String,
  is_active: { type: Boolean, default: true },
  is_sold: { type: Boolean, default: false },
  is_featured: { type: Boolean, default: false },
  promo_label: String
}, { timestamps: true, collection: 'products' });

const offerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  label: String,
  is_active: { type: Boolean, default: true }
}, { timestamps: true, collection: 'offers' });

const requestFields = {
  name: { type: String, required: true }, contact: { type: String, required: true },
  instrument: { type: String, required: true }, message: { type: String, default: '' }
};

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
const Offer = mongoose.models.Offer || mongoose.model('Offer', offerSchema);
const EvaluationRequest = mongoose.models.EvaluationRequest || mongoose.model('EvaluationRequest', new mongoose.Schema(requestFields, { timestamps: true, collection: 'evaluation_requests' }));
const MaintenanceRequest = mongoose.models.MaintenanceRequest || mongoose.model('MaintenanceRequest', new mongoose.Schema({ ...requestFields, preferred_date: String }, { timestamps: true, collection: 'maintenance_requests' }));

let connectionPromise;
function connectMongo() {
  if (!process.env.MONGODB_URI) return null;
  if (!connectionPromise) connectionPromise = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
  return connectionPromise;
}

module.exports = { connectMongo, models: { Product, Offer, EvaluationRequest, MaintenanceRequest } };
