import {
  DataTypes,
  Model,
  type InferAttributes,
  type InferCreationAttributes,
  type CreationOptional,
} from 'sequelize';
import sequelize from '../connection.js';

export class DepartmentModel extends Model<
  InferAttributes<DepartmentModel>,
  InferCreationAttributes<DepartmentModel>
> {
  declare id: string;
  declare name: string;
  declare code: string;
  declare parentDepartmentId: string | null;
  declare headEmployeeId: string | null;
  declare isActive: boolean;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

DepartmentModel.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    name: { type: DataTypes.CITEXT, allowNull: false },
    code: { type: DataTypes.STRING(10), allowNull: false, unique: true },
    parentDepartmentId: { type: DataTypes.STRING, allowNull: true },
    headEmployeeId: { type: DataTypes.STRING, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'departments',
    underscored: true,
  },
);
