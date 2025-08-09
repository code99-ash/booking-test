import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import Property from './property.model';
import User from './user.model';

@Table({ tableName: 'bookings', timestamps: true })
export default class Booking extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id!: number;

  @ForeignKey(() => Property)
  @Column({ type: DataType.INTEGER, field: 'property_id' })
  propertyId!: number;

  @BelongsTo(() => Property)
  property?: Property;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, field: 'booked_by' })
  bookedBy!: number;

  @BelongsTo(() => User)
  bookedByUser?: User;

  @Column({ type: DataType.STRING, field: 'user_name' })
  userName!: string;

  @Column({ type: DataType.DATEONLY, field: 'start_date' })
  startDate!: string;

  @Column({ type: DataType.DATEONLY, field: 'end_date' })
  endDate!: string;
}
