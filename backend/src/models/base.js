import { randomUUID } from 'node:crypto';
import { Schema } from 'mongoose';

// Base de todos los modelos: id de texto (UUID) y fechas de creación y edición.
export function createSchema(fields) {
  return new Schema(
    { _id: { type: String, default: () => randomUUID() }, ...fields },
    { timestamps: true, versionKey: false, toObject: { virtuals: true }, toJSON: { virtuals: true } },
  );
}

// Relación con otro modelo, para usar con populate().
export const belongsTo = (ref, localField) => ({ ref, localField, foreignField: '_id', justOne: true });
