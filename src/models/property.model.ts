import { Table, Column, Model, DataType, HasMany, ForeignKey, BelongsTo } from 'sequelize-typescript';
import Booking from './booking.model';
import User from './user.model';

@Table({ tableName: 'properties', timestamps: true })
export default class Property extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @Column({ type: DataType.STRING, allowNull: false })
  title!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  description!: string;

  @Column({ type: DataType.DECIMAL(10, 2), field: 'price_per_night' })
  pricePerNight!: number;

  @Column({ type: DataType.DATEONLY, field: 'available_from' })
  availableFrom!: string;

  @Column({ type: DataType.DATEONLY, field: 'available_to' })
  availableTo!: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, field: 'created_by' })
  createdBy!: number;

  @BelongsTo(() => User)
  creator?: User;

  @HasMany(() => Booking)
  bookings?: Booking[];
}
