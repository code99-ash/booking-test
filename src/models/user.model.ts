import bcrypt from 'bcryptjs';
import {
    BeforeCreate,
    BeforeUpdate,
    Column,
    DataType,
    HasMany,
    Model,
    Table,
} from 'sequelize-typescript';
import Booking from './booking.model';
import Property from './property.model';

export type UserRole = 'admin' | 'regular';

@Table({ tableName: 'users', timestamps: true })
export default class User extends Model {
    @Column({ type: 
        DataType.INTEGER, 
        autoIncrement: true, 
        primaryKey: true 
    })
    id!: number;

    @Column({ type: 
        DataType.STRING, 
        allowNull: false, 
        unique: true,
        validate: {
            isEmail: {
              msg: 'Please provide a valid email address'
            }
        }
    })
    email!: string;

    @Column({ type: DataType.STRING, allowNull: false })
    password!: string;

    @Column({ 
        type: DataType.ENUM('admin', 'regular'), 
        allowNull: false, 
        defaultValue: 'regular' 
    })
    role!: UserRole;

    @BeforeCreate
    @BeforeUpdate
    static async hashPassword(instance: User) {
        if (instance.changed('password')) {
        const saltRounds = 10;
        instance.password = await bcrypt.hash(instance.password, saltRounds);
        }
    }

    async validatePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.password);
    }

    @HasMany(() => Property)
    properties?: Property[];

    @HasMany(() => Booking)
    bookings?: Booking[];
}
